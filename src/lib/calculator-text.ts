/**
 * Textos del resultado de la calculadora en el idioma de la persona. Lo usan la
 * página y el email, para que digan exactamente lo mismo.
 */
import type { CalcInput, CalcResult } from "@/lib/calculator";
import { fmt, formatMonthly, formatPrice, type Locale } from "@/i18n/config";
import type { UiText } from "@/i18n/ui";

type Plan = { id: string; name: string };

export function formatHours(value: number, lang: Locale) {
  const rounded = value >= 10 ? Math.round(value) : Math.round(value * 10) / 10;
  return rounded.toLocaleString(lang === "en" ? "en-GB" : lang === "ca" ? "ca-ES" : "es-ES");
}

export function formatMoney(value: number, lang: Locale) {
  // Redondeado a decenas: es una estimación.
  return formatPrice(Math.round(value / 10) * 10, lang);
}

/** Al año = lo que se ve al mes × 12, para que las dos cifras cuadren. */
export function formatYearMoney(monthly: number, lang: Locale) {
  return formatPrice(Math.round(monthly / 10) * 10 * 12, lang);
}

export function describeRecommendation(result: CalcResult, t: UiText["calculator"], plans: Plan[], automationName: string, lang: Locale) {
  const rec = result.recommendation;
  const title = rec.kind === "plan" ? (plans.find((plan) => plan.id === rec.planId)?.name ?? rec.name) : automationName;
  const text =
    rec.kind === "automation" ? t.recommendAutomation : rec.planId === "completo" ? t.recommendMessages : t.recommendTasks;
  const price =
    fmt(t.priceFrom, { price: formatPrice(rec.price, lang) }) +
    (rec.monthly ? ` ${fmt(t.priceMonthly, { monthly: formatMonthly(rec.monthly, lang) })}` : "") +
    ` · ${t.noVat}`;
  const payback =
    result.paybackMonths === null
      ? t.paybackNone
      : result.paybackMonths > 36
        ? t.paybackLong
        : fmt(t.payback, { months: Math.max(1, Math.ceil(result.paybackMonths)) });
  const path = rec.kind === "automation" ? "/servicios/automatizacion-n8n" : "/#precios";
  return { title, text, price, payback, path };
}

/** Líneas con los números que puso la persona (para el email). */
export function describeInputs(input: CalcInput, t: UiText["emails"]["calculator"], lang: Locale) {
  return {
    messages: fmt(t.inputMessages, { count: input.messagesPerDay, minutes: input.minutesPerMessage }),
    tasks: fmt(t.inputTasks, { count: input.tasksPerWeek, minutes: input.minutesPerTask }),
    repetitive: fmt(t.inputRepetitive, { hours: formatHours(input.repetitiveHours, lang) }),
    cost: fmt(t.inputCost, { money: formatPrice(input.hourlyCost, lang), days: input.daysPerWeek }),
  };
}
