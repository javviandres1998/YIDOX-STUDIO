/**
 * ============================================================================
 * Packs y precios (sin IVA) — confirmados por Javier el 2026-12-26
 * ============================================================================
 * Todo se presenta "desde". La cuota mensual es de mantenimiento y es
 * obligatoria durante el primer año. Si cambian, actualiza también
 * `oficina-virtual/memoria/precios.md`.
 * ============================================================================
 */
export type PricingPlan = {
  id: string;
  name: string;
  tagline: string;
  priceFrom: number;
  monthly: number;
  delivery: string;
  features: string[];
  highlighted?: boolean;
  cta: string;
};

export const pricingPlans: PricingPlan[] = [
  {
    id: "web",
    name: "Web + SEO local",
    tagline: "Para que te encuentren en Google en tu zona y te contacten.",
    priceFrom: 590,
    monthly: 29,
    delivery: "Entrega en 1–2 semanas",
    features: [
      "Web a medida de hasta 5 secciones, adaptada al móvil",
      "SEO local: ficha de Google optimizada y textos pensados para tu zona",
      "Formulario de contacto que llega a tu correo",
      "Dominio, hosting y certificado de seguridad",
    ],
    cta: "Quiero mi web",
  },
  {
    id: "web-crm",
    name: "Web + CRM a medida",
    tagline: "Tu web y la herramienta con la que gestionas el negocio, conectadas.",
    priceFrom: 1990,
    monthly: 69,
    delivery: "Entrega en 3–4 semanas",
    features: [
      "Todo lo del pack Web + SEO local",
      "CRM a medida: clientes, pedidos o citas, como trabajas tú",
      "Reservas o pedidos online que entran directos al CRM",
      "Panel con estadísticas de tu negocio",
      "Web editable desde el panel: textos, fotos y promociones",
    ],
    highlighted: true,
    cta: "Quiero web + CRM",
  },
  {
    id: "completo",
    name: "Pack completo con IA",
    tagline: "Tu negocio funcionando solo: atención, avisos y gestión en un sistema.",
    priceFrom: 4490,
    monthly: 129,
    delivery: "Plazo según alcance",
    features: [
      "Todo lo del pack Web + CRM a medida",
      "Agente de IA que atiende 24 h por WhatsApp o en la web",
      "WhatsApp conectado: confirmaciones, recordatorios y avisos",
      "Automatizaciones a medida con n8n",
      "Caja, facturas y fichajes del equipo",
    ],
    cta: "Hablemos de tu proyecto",
  },
];

export function formatEuros(value: number) {
  // es-ES no agrupa los números de 4 cifras (1990), así que el punto se pone a mano: 1.990 €.
  return `${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} €`;
}

/** Opciones del campo "¿Qué te interesa?" del formulario de contacto. */
export const INTEREST_OPTIONS = [
  { value: "", label: "Aún no lo sé" },
  ...pricingPlans.map((plan) => ({ value: plan.id, label: `${plan.name} (desde ${formatEuros(plan.priceFrom)})` })),
  { value: "automatizacion", label: "Una automatización suelta" },
] as const;

export const INTEREST_VALUES = ["", "web", "web-crm", "completo", "automatizacion"] as const;
export type Interest = (typeof INTEREST_VALUES)[number];

/** Evento que lanzan los botones de precios para preseleccionar el pack en el formulario. */
export const SELECT_PLAN_EVENT = "yidox:select-plan";
