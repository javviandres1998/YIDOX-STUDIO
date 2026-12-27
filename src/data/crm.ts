/** Estados de las solicitudes y presupuestos del CRM. */
export const LEAD_STATUSES = [
  { id: "nuevo", label: "Nueva", className: "bg-brand-accent/15 text-[#c2410c] ring-brand-accent/30" },
  { id: "contactado", label: "Contactada", className: "bg-brand-indigo/10 text-brand-indigo-deep ring-brand-indigo/25" },
  { id: "propuesta", label: "Propuesta enviada", className: "bg-amber-100 text-amber-800 ring-amber-300" },
  { id: "ganado", label: "Ganada", className: "bg-brand-teal/15 text-brand-teal-deep ring-brand-teal/40" },
  { id: "perdido", label: "Perdida", className: "bg-black/5 text-brand-muted ring-black/10" },
] as const;

export const QUOTE_STATUSES = [
  { id: "borrador", label: "Borrador", className: "bg-black/5 text-brand-muted ring-black/10" },
  { id: "enviado", label: "Enviado", className: "bg-brand-indigo/10 text-brand-indigo-deep ring-brand-indigo/25" },
  { id: "aceptado", label: "Aceptado", className: "bg-brand-teal/15 text-brand-teal-deep ring-brand-teal/40" },
  { id: "rechazado", label: "Rechazado", className: "bg-brand-accent/15 text-[#c2410c] ring-brand-accent/30" },
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number]["id"];
export type QuoteStatus = (typeof QUOTE_STATUSES)[number]["id"];

export function leadStatus(id: string) {
  return LEAD_STATUSES.find((status) => status.id === id) ?? LEAD_STATUSES[0];
}
export function quoteStatus(id: string) {
  return QUOTE_STATUSES.find((status) => status.id === id) ?? QUOTE_STATUSES[0];
}
