import { formatEuros, pricingPlans, type PricingPlan } from "@/data/pricing";

/**
 * Test «¿Qué necesito?»: preguntas y reglas que recomiendan un pack.
 * Se usa igual en el navegador (para enseñar el resultado) y en el servidor
 * (para guardar la solicitud en el CRM), así que no puede depender de nada del servidor.
 */

export type QuizOption = { id: string; label: string; hint?: string };
export type QuizQuestion = {
  id: "sector" | "web" | "pains" | "team" | "timing";
  title: string;
  help?: string;
  multiple?: boolean;
  options: QuizOption[];
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "sector",
    title: "¿A qué se dedica tu negocio?",
    options: [
      { id: "peluquerias", label: "Peluquería o estética" },
      { id: "clinicas-fisioterapia", label: "Clínica, fisioterapia o salud" },
      { id: "inmobiliarias", label: "Inmobiliaria" },
      { id: "distribuidores-industria", label: "Distribución, industria o almacén" },
      { id: "otro", label: "Otro tipo de negocio" },
    ],
  },
  {
    id: "web",
    title: "¿Tienes página web?",
    options: [
      { id: "no", label: "No, todavía no" },
      { id: "vieja", label: "Sí, pero está anticuada o no me trae clientes" },
      { id: "buena", label: "Sí, y funciona bien" },
    ],
  },
  {
    id: "pains",
    title: "¿Qué te quita más tiempo o te hace perder clientes?",
    help: "Puedes marcar varias.",
    multiple: true,
    options: [
      { id: "mensajes", label: "Contestar mensajes y llamadas" },
      { id: "citas", label: "Gestionar citas y recordatorios" },
      { id: "datos", label: "Pasar pedidos o datos a mano" },
      { id: "seguimiento", label: "Hacer seguimiento de clientes y presupuestos" },
      { id: "gestion", label: "Facturas, stock o fichajes del equipo" },
      { id: "google", label: "Que no me encuentran en Google" },
    ],
  },
  {
    id: "team",
    title: "¿Cuántas personas sois?",
    options: [
      { id: "solo", label: "Solo yo" },
      { id: "2-5", label: "De 2 a 5" },
      { id: "6-20", label: "De 6 a 20" },
      { id: "20+", label: "Más de 20" },
    ],
  },
  {
    id: "timing",
    title: "¿Para cuándo lo necesitas?",
    options: [
      { id: "ya", label: "Lo antes posible" },
      { id: "1-3", label: "En 1 a 3 meses" },
      { id: "mirando", label: "Solo estoy mirando opciones" },
    ],
  },
];

export type QuizAnswers = {
  sector: string;
  web: string;
  pains: string[];
  team: string;
  timing: string;
};

export type QuizPack = "web" | "web-crm" | "completo" | "automatizacion";

export type QuizResult = {
  pack: QuizPack;
  name: string;
  price: string;
  monthly: string | null;
  summary: string;
  reasons: string[];
  sectorSlug: string | null;
};

const AUTOMATION_PAINS = ["mensajes", "citas", "datos", "seguimiento", "gestion"];

/** Textos del resultado del test (se traducen y se cambian desde el CRM como el resto de la web). */
export const QUIZ_TEXT = {
  reasons: {
    mensajes: "Respuesta inmediata a cada mensaje, también de noche, con un agente de IA por WhatsApp o en la web.",
    citas: "Reservas online que entran solas en tu sistema, con recordatorios automáticos para que no falte nadie.",
    datos: "Los pedidos y datos se pasan solos de un sitio a otro, sin copiar nada a mano.",
    seguimiento: "Cada cliente y presupuesto en un CRM, con avisos para que ninguno se quede sin respuesta.",
    gestion: "Facturas, stock o fichajes del equipo en el mismo sistema que el resto del negocio.",
    google: "SEO local y ficha de Google optimizada para que te encuentren en tu zona.",
    webNo: "Una web a medida, rápida y pensada para el móvil, que convierte visitas en contactos.",
    webOld: "Renovamos tu web para que se vea bien en el móvil y te traiga clientes.",
  },
  summaries: {
    web: "Lo primero es que te encuentren y te puedan contactar fácilmente. Con esto empiezas con buen pie.",
    "web-crm": "Además de la web, te conviene tener a tus clientes, citas o pedidos ordenados en un solo sitio.",
    completo: "Tienes varias tareas repetitivas que se pueden hacer solas. Te conviene un sistema completo con IA.",
    automatizacion: "Tu web ya funciona: no hace falta empezar de cero. Automatizamos justo la tarea que más tiempo te quita.",
  },
  automationName: "Una automatización a medida",
};
export type QuizText = typeof QUIZ_TEXT;

type PriceFormat = { price: (value: number) => string; monthly: (value: number) => string };
const SPANISH_FORMAT: PriceFormat = { price: formatEuros, monthly: (value) => `${value} €/mes` };

/** Comprueba que las respuestas son opciones válidas del test. */
export function isValidAnswers(answers: QuizAnswers) {
  const valid = (id: QuizQuestion["id"], value: string) =>
    QUIZ_QUESTIONS.find((question) => question.id === id)!.options.some((option) => option.id === value);
  return (
    valid("sector", answers.sector) &&
    valid("web", answers.web) &&
    valid("team", answers.team) &&
    valid("timing", answers.timing) &&
    Array.isArray(answers.pains) &&
    answers.pains.length > 0 &&
    answers.pains.length <= 6 &&
    answers.pains.every((pain) => valid("pains", pain))
  );
}

/**
 * Pack recomendado. En la web se llama con los textos y precios del idioma de la página;
 * en el servidor (CRM y aviso por email), con los de español.
 */
export function recommend(
  answers: QuizAnswers,
  options: { text?: QuizText; plans?: PricingPlan[]; format?: PriceFormat } = {}
): QuizResult {
  const text = options.text ?? QUIZ_TEXT;
  const plans = options.plans ?? pricingPlans;
  const format = options.format ?? SPANISH_FORMAT;
  const automationPains = answers.pains.filter((pain) => AUTOMATION_PAINS.includes(pain));
  const bigTeam = answers.team === "6-20" || answers.team === "20+";

  let pack: QuizPack;
  if (automationPains.length === 0) pack = "web";
  else if (answers.web === "buena" && automationPains.length <= 2 && !bigTeam) pack = "automatizacion";
  else if (automationPains.length >= 3 && (bigTeam || answers.pains.includes("mensajes"))) pack = "completo";
  else pack = "web-crm";

  const reasons: string[] = [];
  if (pack !== "automatizacion") {
    if (answers.web === "no") reasons.push(text.reasons.webNo);
    if (answers.web === "vieja") reasons.push(text.reasons.webOld);
  }
  for (const pain of answers.pains) {
    if (pain === "google" && pack === "automatizacion") continue;
    const reason = text.reasons[pain as keyof QuizText["reasons"]];
    if (reason) reasons.push(reason);
  }

  const sectorSlug = answers.sector === "otro" ? null : answers.sector;

  if (pack === "automatizacion") {
    return {
      pack,
      name: text.automationName,
      price: format.price(600),
      monthly: null,
      summary: text.summaries.automatizacion,
      reasons,
      sectorSlug,
    };
  }

  const plan = plans.find((item) => item.id === pack)!;
  return {
    pack,
    name: plan.name,
    price: format.price(plan.priceFrom),
    monthly: format.monthly(plan.monthly),
    summary: text.summaries[pack],
    reasons,
    sectorSlug,
  };
}

/** Texto legible de una respuesta, para el CRM y el email. */
export function answerLabel(id: QuizQuestion["id"], value: string | string[]) {
  const question = QUIZ_QUESTIONS.find((item) => item.id === id)!;
  const values = Array.isArray(value) ? value : [value];
  return values.map((item) => question.options.find((option) => option.id === item)?.label ?? item).join(", ");
}

/** Resumen de las respuestas para guardar en la solicitud. */
export function describeAnswers(answers: QuizAnswers, result: QuizResult, comment?: string) {
  return [
    "Ha hecho el test «¿Qué necesito?» de la web.",
    "",
    `Recomendación: ${result.name} (desde ${result.price}${result.monthly ? ` + ${result.monthly}` : ""})`,
    "",
    `Negocio: ${answerLabel("sector", answers.sector)}`,
    `Web: ${answerLabel("web", answers.web)}`,
    `Le quita tiempo: ${answerLabel("pains", answers.pains)}`,
    `Equipo: ${answerLabel("team", answers.team)}`,
    `Para cuándo: ${answerLabel("timing", answers.timing)}`,
    ...(comment ? ["", "Comentario:", comment] : []),
  ].join("\n");
}
