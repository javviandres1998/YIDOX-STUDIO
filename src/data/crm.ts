/** Fases del embudo de ventas y estados de los presupuestos del CRM. */
export const LEAD_STATUSES = [
  { id: "nuevo", label: "Nuevo", dot: "bg-brand-accent", className: "bg-brand-accent/12 text-crm-hot ring-brand-accent/30" },
  { id: "contactado", label: "Contactado", dot: "bg-brand-indigo", className: "bg-brand-indigo/10 text-crm-link ring-brand-indigo/25" },
  { id: "reunion", label: "Reunión", dot: "bg-sky-500", className: "bg-sky-500/10 text-crm-link ring-sky-500/25" },
  { id: "propuesta", label: "Propuesta", dot: "bg-amber-400", className: "bg-amber-400/15 text-crm-warn ring-amber-400/40" },
  { id: "ganado", label: "Ganado", dot: "bg-brand-teal", className: "bg-brand-teal/15 text-crm-positive ring-brand-teal/40" },
  { id: "perdido", label: "Perdido", dot: "bg-crm-muted", className: "bg-crm-text/5 text-crm-muted ring-crm-line" },
] as const;

/** Fases abiertas: lo que aún se puede ganar. */
export const OPEN_STATUSES = ["nuevo", "contactado", "reunion", "propuesta"] as const;

export const QUOTE_STATUSES = [
  { id: "borrador", label: "Borrador", className: "bg-crm-text/5 text-crm-muted ring-crm-line" },
  { id: "enviado", label: "Enviado", className: "bg-brand-indigo/10 text-crm-link ring-brand-indigo/25" },
  { id: "aceptado", label: "Aceptado", className: "bg-brand-teal/15 text-crm-positive ring-brand-teal/40" },
  { id: "rechazado", label: "Rechazado", className: "bg-brand-accent/12 text-crm-hot ring-brand-accent/30" },
] as const;

/** Cómo llegó la oportunidad. */
export const LEAD_SOURCES = [
  { id: "web", label: "Formulario web" },
  { id: "test", label: "Test de la web" },
  { id: "guia", label: "Guía gratuita" },
  { id: "calculadora", label: "Calculadora de la web" },
  { id: "reserva", label: "Llamada reservada en la web" },
  { id: "chat", label: "Asistente de la web" },
  { id: "llamada", label: "Llamada" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "visita", label: "Visita" },
  { id: "instagram", label: "Instagram" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "recomendacion", label: "Recomendación" },
  { id: "prospeccion", label: "Prospección (en frío)" },
  { id: "email", label: "Correo" },
  { id: "n8n", label: "Automatización (n8n)" },
  { id: "manual", label: "Otro" },
] as const;

/** Tipos de entrada en el historial del cliente. */
export const ACTIVITY_KINDS = [
  { id: "nota", label: "Nota", icon: "✎" },
  { id: "llamada", label: "Llamada", icon: "☏" },
  { id: "whatsapp", label: "WhatsApp", icon: "✆" },
  { id: "email", label: "Email", icon: "✉" },
  { id: "reunion", label: "Reunión", icon: "◷" },
  { id: "sistema", label: "CRM", icon: "•" },
] as const;

/** Sectores para clasificar clientes (los mismos de la web, más "Otro"). */
export const CLIENT_SECTORS = [
  "Peluquería y estética",
  "Clínica y fisioterapia",
  "Inmobiliaria",
  "Distribución e industria",
  "Comercio",
  "Hostelería",
  "Servicios profesionales",
  "Otro",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number]["id"];
export type QuoteStatus = (typeof QUOTE_STATUSES)[number]["id"];

export function leadStatus(id: string) {
  return LEAD_STATUSES.find((status) => status.id === id) ?? LEAD_STATUSES[0];
}
export function quoteStatus(id: string) {
  return QUOTE_STATUSES.find((status) => status.id === id) ?? QUOTE_STATUSES[0];
}
export function leadSource(id: string) {
  return LEAD_SOURCES.find((source) => source.id === id)?.label ?? id;
}
export function activityKind(id: string) {
  return ACTIVITY_KINDS.find((kind) => kind.id === id) ?? ACTIVITY_KINDS[0];
}
