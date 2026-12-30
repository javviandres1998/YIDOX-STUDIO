/**
 * Calculadora de horas perdidas (/calculadora). Cálculo puro, sin dependencias de
 * servidor: lo usan la página (en el navegador) y la API (para el informe por email).
 * Todo sale de los números que pone la persona; el % automatizable lo elige ella.
 */
import { formatEuros, pricingPlans } from "@/data/pricing";
import { AUTOMATION_PRICE_FROM } from "@/data/services";

/** Los informes se guardan en "downloads" con este nombre de guía. */
export const CALCULATOR_GUIDE = "calculadora";

/** Semanas medias por mes (52 / 12). */
export const WEEKS_PER_MONTH = 52 / 12;

export type CalcInput = {
  /** Mensajes y llamadas que se contestan a mano al día. */
  messagesPerDay: number;
  minutesPerMessage: number;
  /** Citas, pedidos o presupuestos gestionados a mano por semana. */
  tasksPerWeek: number;
  minutesPerTask: number;
  /** Otras horas a la semana en tareas repetitivas (copiar datos, hojas de cálculo…). */
  repetitiveHours: number;
  /** Coste de una hora de trabajo (€). */
  hourlyCost: number;
  /** Días que se trabaja a la semana. */
  daysPerWeek: number;
  /** % que la persona cree que se podría automatizar. */
  automatable: number;
};

export const CALC_LIMITS: Record<keyof CalcInput, { min: number; max: number; step: number; default: number }> = {
  messagesPerDay: { min: 0, max: 200, step: 1, default: 20 },
  minutesPerMessage: { min: 0, max: 30, step: 1, default: 2 },
  tasksPerWeek: { min: 0, max: 300, step: 1, default: 15 },
  minutesPerTask: { min: 0, max: 120, step: 1, default: 5 },
  repetitiveHours: { min: 0, max: 40, step: 0.5, default: 3 },
  hourlyCost: { min: 5, max: 150, step: 1, default: 20 },
  daysPerWeek: { min: 1, max: 7, step: 1, default: 5 },
  automatable: { min: 10, max: 90, step: 5, default: 50 },
};

export const CALC_FIELDS = Object.keys(CALC_LIMITS) as (keyof CalcInput)[];

export function defaultCalcInput(): CalcInput {
  return Object.fromEntries(CALC_FIELDS.map((key) => [key, CALC_LIMITS[key].default])) as CalcInput;
}

/** Ajusta cada valor a su rango (por si llega algo raro). */
export function clampCalcInput(input: Partial<Record<keyof CalcInput, unknown>>): CalcInput {
  const result = defaultCalcInput();
  for (const key of CALC_FIELDS) {
    const value = Number(input[key]);
    if (Number.isFinite(value)) result[key] = Math.min(CALC_LIMITS[key].max, Math.max(CALC_LIMITS[key].min, value));
  }
  return result;
}

export type CalcArea = "messages" | "tasks" | "repetitive";

export type CalcRecommendation =
  | { kind: "plan"; planId: "web-crm" | "completo"; name: string; price: number; monthly: number }
  | { kind: "automation"; price: number; monthly: 0 };

export type CalcResult = {
  /** Horas al mes por cada parte. */
  hours: Record<CalcArea, number>;
  monthlyHours: number;
  monthlyCost: number;
  yearlyHours: number;
  yearlyCost: number;
  /** Lo que se recuperaría con el % elegido. */
  recoverableHours: number;
  recoverableCost: number;
  /** De dónde se va más tiempo. */
  mainArea: CalcArea;
  recommendation: CalcRecommendation;
  /** Meses para recuperar la inversión con el ahorro elegido (null si no compensa). */
  paybackMonths: number | null;
};

function planRecommendation(planId: "web-crm" | "completo"): CalcRecommendation {
  const plan = pricingPlans.find((item) => item.id === planId)!;
  return { kind: "plan", planId, name: plan.name, price: plan.priceFrom, monthly: plan.monthly };
}

export function calculate(raw: CalcInput): CalcResult {
  const input = clampCalcInput(raw);
  const hours: Record<CalcArea, number> = {
    messages: (input.messagesPerDay * input.minutesPerMessage * input.daysPerWeek * WEEKS_PER_MONTH) / 60,
    tasks: (input.tasksPerWeek * input.minutesPerTask * WEEKS_PER_MONTH) / 60,
    repetitive: input.repetitiveHours * WEEKS_PER_MONTH,
  };
  const monthlyHours = hours.messages + hours.tasks + hours.repetitive;
  const monthlyCost = monthlyHours * input.hourlyCost;
  const share = input.automatable / 100;
  const recoverableHours = monthlyHours * share;
  const recoverableCost = monthlyCost * share;

  const mainArea = (Object.keys(hours) as CalcArea[]).reduce((best, area) => (hours[area] > hours[best] ? area : best), "messages");
  // Los mensajes los resuelve el agente de IA (Pack completo); citas y pedidos, el CRM;
  // el resto, una automatización suelta. Con muy pocas horas, mejor empezar por una automatización.
  const recommendation: CalcRecommendation =
    monthlyHours < 8 || mainArea === "repetitive"
      ? { kind: "automation", price: AUTOMATION_PRICE_FROM, monthly: 0 }
      : planRecommendation(mainArea === "messages" ? "completo" : "web-crm");

  const net = recoverableCost - recommendation.monthly;
  const paybackMonths = net > 0 ? recommendation.price / net : null;

  return {
    hours,
    monthlyHours,
    monthlyCost,
    yearlyHours: monthlyHours * 12,
    yearlyCost: monthlyCost * 12,
    recoverableHours,
    recoverableCost,
    mainArea,
    recommendation,
    paybackMonths,
  };
}

/** Resumen corto (en español, para el CRM) de un informe guardado en downloads.details. */
export function summarizeCalcDetails(details: string | null | undefined): string[] | null {
  if (!details) return null;
  try {
    const { input, result } = JSON.parse(details) as { input: CalcInput; result: CalcResult };
    const h = (value: number) => (value >= 10 ? Math.round(value) : Math.round(value * 10) / 10).toLocaleString("es-ES");
    const euros = (value: number) => formatEuros(Math.round(value / 10) * 10);
    const rec = result.recommendation.kind === "plan" ? result.recommendation.name : "Automatización suelta";
    return [
      `Pierde ${h(result.monthlyHours)} h al mes (≈ ${euros(result.monthlyCost)} al mes, ${euros(Math.round(result.monthlyCost / 10) * 10 * 12)} al año).`,
      `${input.messagesPerDay} mensajes/llamadas al día × ${input.minutesPerMessage} min · ${input.tasksPerWeek} citas/pedidos a la semana × ${input.minutesPerTask} min · ${h(input.repetitiveHours)} h/semana en otras tareas.`,
      `Hora a ${input.hourlyCost} €, ${input.daysPerWeek} días a la semana. Cree que se puede automatizar el ${input.automatable}% (≈ ${h(result.recoverableHours)} h al mes).`,
      `Le recomendamos: ${rec}.`,
    ];
  } catch {
    return null;
  }
}
