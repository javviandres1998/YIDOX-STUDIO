/** Proyectos, cuotas y cobros: fases, estados y plantillas. */

export const PROJECT_PHASES = [
  { id: "arranque", label: "Arranque", dot: "bg-brand-accent", className: "bg-brand-accent/12 text-crm-hot ring-brand-accent/30" },
  { id: "diseno", label: "Diseño", dot: "bg-brand-indigo", className: "bg-brand-indigo/10 text-crm-link ring-brand-indigo/25" },
  { id: "desarrollo", label: "Desarrollo", dot: "bg-sky-500", className: "bg-sky-500/10 text-crm-link ring-sky-500/25" },
  { id: "revision", label: "Revisión del cliente", dot: "bg-amber-400", className: "bg-amber-400/15 text-crm-warn ring-amber-400/40" },
  { id: "entregado", label: "Entregado", dot: "bg-brand-teal", className: "bg-brand-teal/15 text-crm-positive ring-brand-teal/40" },
] as const;

export const SUBSCRIPTION_STATUSES = [
  { id: "pendiente", label: "Empieza al entregar", className: "bg-crm-text/5 text-crm-muted ring-crm-line" },
  { id: "activa", label: "Activa", className: "bg-brand-teal/15 text-crm-positive ring-brand-teal/40" },
  { id: "pausada", label: "Pausada", className: "bg-amber-400/15 text-crm-warn ring-amber-400/40" },
  { id: "cancelada", label: "Cancelada", className: "bg-brand-accent/12 text-crm-hot ring-brand-accent/30" },
] as const;

export const PAYMENT_METHODS = ["Transferencia", "Bizum", "Tarjeta", "Domiciliación", "Efectivo"] as const;

export const PAYMENT_KINDS = [
  { id: "senal", label: "Señal" },
  { id: "entrega", label: "Entrega" },
  { id: "cuota", label: "Cuota" },
  { id: "otro", label: "Otro" },
] as const;

/** Lista de tareas y días hasta la entrega según el pack vendido. */
const WEB_TASKS = [
  "Recoger textos, fotos y logo",
  "Dominio y correo",
  "Diseño de la portada",
  "Aprobación del diseño por el cliente",
  "Maquetar todas las secciones",
  "Formulario de contacto",
  "SEO local: ficha de Google y páginas por zona",
  "Pruebas en móvil",
  "Publicar y conectar el dominio",
  "Enseñar al cliente a usarla",
];

const CRM_TASKS = [
  "Reunión para definir el CRM",
  "Diseñar la base de datos y las pantallas",
  "Desarrollar el CRM",
  "Reservas o pedidos online conectados al CRM",
  "Panel con estadísticas",
  "Web editable desde el panel",
  "Formación al equipo",
];

const FULL_TASKS = [
  "Conectar WhatsApp",
  "Agente de IA: guion, pruebas y puesta en marcha",
  "Caja, facturas y fichajes",
  "Automatizaciones con n8n",
];

export const PROJECT_TEMPLATES: Record<string, { days: number; tasks: string[] }> = {
  web: { days: 21, tasks: WEB_TASKS },
  "web-crm": { days: 45, tasks: [...WEB_TASKS.slice(0, -1), ...CRM_TASKS] },
  completo: { days: 60, tasks: [...WEB_TASKS.slice(0, -1), ...CRM_TASKS.slice(0, -1), ...FULL_TASKS, "Formación al equipo"] },
  otro: { days: 30, tasks: ["Reunión de arranque", "Recoger el material del cliente", "Desarrollo", "Revisión con el cliente", "Entrega y formación"] },
};

export function projectPhase(id: string) {
  return PROJECT_PHASES.find((phase) => phase.id === id) ?? PROJECT_PHASES[0];
}
export function subscriptionStatus(id: string) {
  return SUBSCRIPTION_STATUSES.find((status) => status.id === id) ?? SUBSCRIPTION_STATUSES[0];
}

/* ---------------------------------------------------------- Fechas (AAAA-MM-DD) */

export function addDays(date: string, days: number) {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

/** Suma meses sin saltarse fin de mes (31 ene + 1 mes = 28/29 feb). */
export function addMonths(date: string, months: number) {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  const target = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return target.toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000);
}
