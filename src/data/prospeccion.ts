/**
 * Prospección: estados, detección de sector, puntuación automática y plantillas.
 * Funciones puras: se usan en el servidor al importar y en la vista previa del navegador.
 */

export const PROSPECT_STATUSES = [
  { id: "por_contactar", label: "Por contactar", dot: "bg-slate-400", className: "bg-crm-sunken text-crm-muted ring-crm-line" },
  { id: "contactado", label: "Contactado", dot: "bg-indigo-500", className: "bg-indigo-500/10 text-crm-link ring-indigo-500/25" },
  { id: "respondio", label: "Respondió", dot: "bg-amber-500", className: "bg-amber-500/10 text-crm-warn ring-amber-500/25" },
  { id: "interesado", label: "Interesado", dot: "bg-emerald-500", className: "bg-emerald-500/10 text-crm-positive ring-emerald-500/25" },
  { id: "sin_respuesta", label: "Sin respuesta", dot: "bg-slate-300", className: "bg-crm-sunken text-crm-muted ring-crm-line" },
  { id: "descartado", label: "Descartado", dot: "bg-rose-400", className: "bg-rose-500/10 text-crm-hot ring-rose-500/25" },
] as const;

export type ProspectStatus = (typeof PROSPECT_STATUSES)[number]["id"];

export function prospectStatus(id: string) {
  return PROSPECT_STATUSES.find((status) => status.id === id) ?? PROSPECT_STATUSES[0];
}

/** Días de los seguimientos desde el primer contacto (decidido: a los 3 y a los 7). */
export const FOLLOW_UP_DAYS = [3, 7] as const;
/** Días que se espera respuesta tras el último seguimiento antes de pasar a «Sin respuesta». */
export const WAIT_AFTER_LAST_DAYS = 5;

const SECTOR_RULES: { sector: string; words: string[] }[] = [
  { sector: "Distribución e industria", words: ["distribu", "mayorista", "fabric", "industri", "wholesale", "manufactur", "logistic", "almac", "suministr", "taller", "metal", "imprenta", "packaging", "importa", "exporta"] },
  { sector: "Inmobiliaria", words: ["inmobiliari", "real estate", "fincas", "propiedad", "property", "alquiler de vivienda"] },
  { sector: "Clínica y fisioterapia", words: ["clínic", "clinic", "fisio", "physio", "dental", "dentist", "médic", "medic", "podolog", "psicolog", "osteop", "veterin", "óptica", "optica"] },
  { sector: "Peluquería y estética", words: ["peluquer", "barber", "estétic", "estetic", "belleza", "beauty", "hair", "salon", "salón", "uñas", "nail", "spa"] },
  { sector: "Hostelería", words: ["restaurant", "bar ", "cafeter", "hotel", "hostal", "catering"] },
  { sector: "Servicios profesionales", words: ["asesor", "gestor", "abogad", "lawyer", "consult", "arquitect", "ingenier", "seguros", "insurance", "contab", "account", "academia", "formación", "autoescuela"] },
  { sector: "Comercio", words: ["tienda", "store", "shop", "comercio", "boutique", "ferreter", "librer", "floris", "concesionario"] },
];

export function detectSector(...texts: (string | null | undefined)[]) {
  const value = ` ${texts.filter(Boolean).join(" ").toLowerCase()} `;
  return SECTOR_RULES.find((rule) => rule.words.some((word) => value.includes(word)))?.sector ?? null;
}

/** Sectores en los que Yidox tiene casos o soluciones probadas (puntúan más). */
const SECTOR_POINTS: Record<string, number> = {
  "Distribución e industria": 30,
  Inmobiliaria: 25,
  "Clínica y fisioterapia": 25,
  "Peluquería y estética": 20,
  "Servicios profesionales": 15,
  Comercio: 10,
  Hostelería: 8,
};

const NEAR_CITIES = [
  "martorell", "barcelona", "sant andreu de la barca", "abrera", "olesa", "esparreguera", "sant esteve sesrovires", "gelida",
  "molins de rei", "el papiol", "castellbisbal", "sant feliu de llobregat", "cornellà", "cornella", "l'hospitalet", "hospitalet",
  "terrassa", "sabadell", "rubí", "rubi", "sant cugat", "igualada", "vilafranca", "sant boi", "viladecans", "gavà", "gava",
  "castelldefels", "el prat", "esplugues", "sant joan despí", "sant just", "badalona", "mataró", "mataro", "granollers",
];

export type ScoreInput = {
  sector: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  address?: string | null;
  google_rating: number | null;
  google_reviews: number | null;
  employees: number | null;
};

/** Puntuación 0-100 y el porqué de cada punto (se enseña en la ficha). */
export function scoreProspect(input: ScoreInput) {
  const parts: { label: string; points: number }[] = [];
  const add = (label: string, points: number) => points && parts.push({ label, points });

  if (input.sector) add(`Sector: ${input.sector}`, SECTOR_POINTS[input.sector] ?? 5);

  const reviews = input.google_reviews ?? 0;
  if (reviews >= 150) add(`${reviews} reseñas en Google (negocio grande)`, 20);
  else if (reviews >= 50) add(`${reviews} reseñas en Google`, 14);
  else if (reviews >= 15) add(`${reviews} reseñas en Google`, 8);
  else if (reviews > 0) add(`${reviews} reseñas en Google`, 3);

  const employees = input.employees ?? 0;
  if (employees >= 20) add(`${employees} empleados`, 20);
  else if (employees >= 8) add(`${employees} empleados`, 14);
  else if (employees >= 3) add(`${employees} empleados`, 6);

  if (input.google_rating !== null && input.google_rating >= 4.3) add(`Nota ${input.google_rating} en Google (cuida a sus clientes)`, 6);

  if (input.website) add("Tiene web (invierte en digital)", 10);
  else add("Sin web (oportunidad clara)", 8);

  if (input.phone) add("Teléfono", 4);
  if (input.email) add("Email", 4);

  const place = `${input.city ?? ""} ${input.address ?? ""}`.toLowerCase();
  if (NEAR_CITIES.some((city) => place.includes(city))) add("Cerca (Barcelona y alrededores)", 8);

  const total = Math.min(100, parts.reduce((sum, part) => sum + part.points, 0));
  return { total, parts };
}

/** Clave para no importar dos veces la misma empresa: dominio, si no teléfono, si no nombre + población. */
export function dedupeKey(input: { name: string; website: string | null; phone: string | null; city: string | null }) {
  const domain = normalizeDomain(input.website);
  if (domain) return `web:${domain}`;
  const digits = (input.phone ?? "").replace(/\D/g, "").slice(-9);
  if (digits.length === 9) return `tel:${digits}`;
  const plain = (value: string | null) =>
    (value ?? "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  return `nom:${plain(input.name)}|${plain(input.city)}`;
}

export function normalizeDomain(website: string | null | undefined) {
  if (!website) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(website) ? website : `https://${website}`);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    // Perfiles en redes o directorios no identifican a la empresa.
    if (/(facebook|instagram|linkedin|google|tiktok|youtube|twitter|x)\.com$|wa\.me$|linktr\.ee$/.test(host)) return null;
    return host.includes(".") ? host : null;
  } catch {
    return null;
  }
}

/** Móvil español apto para WhatsApp (6xx / 7xx), en formato internacional. */
export function whatsappNumber(phone: string | null | undefined) {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0034")) digits = digits.slice(4);
  if (digits.length === 11 && digits.startsWith("34")) digits = digits.slice(2);
  if (digits.length === 9) return /^[67]/.test(digits) ? `34${digits}` : null;
  // Número extranjero ya con prefijo: se intenta tal cual.
  return digits.length >= 11 && !digits.startsWith("34") ? digits : null;
}

export type ProspectTemplates = { whatsapp: string; emailSubject: string; emailBody: string };

export const DEFAULT_TEMPLATES: ProspectTemplates = {
  whatsapp:
    "{saludo}, soy Javier, de Yidox Studio (Martorell). Ayudo a negocios como {empresa} a que cada cliente reciba respuesta al momento y las reservas o pedidos entren solos, con web, CRM e inteligencia artificial. ¿Te enseño en 10 minutos cómo lo haría en vuestro caso? Sin compromiso.",
  emailSubject: "{empresa}: una idea para ahorrar horas cada semana",
  emailBody: [
    "{saludo}:",
    "",
    "Soy Javier, de Yidox Studio, una agencia de Martorell que conecta webs, CRM e inteligencia artificial para que las empresas dejen de perder tiempo en tareas repetitivas.",
    "",
    "He visto {empresa} y creo que podríamos ayudaros a responder antes a cada cliente, tener todos los contactos y pedidos en un mismo sitio y automatizar los seguimientos.",
    "",
    "¿Te parece si lo vemos en una llamada de 10 minutos esta semana? Sin compromiso.",
    "",
    "Un saludo,",
    "Javier Andrés · Yidox Studio",
    "717 128 299 · yidox-studio.cloud",
    "",
    "Si no te interesa, dímelo y no vuelvo a escribirte.",
  ].join("\n"),
};

export const TEMPLATE_FIELDS = ["{saludo}", "{empresa}", "{contacto}", "{sector}", "{ciudad}", "{web}"] as const;

export function fillTemplate(
  template: string,
  prospect: { name: string; contact_name: string | null; sector: string | null; city: string | null; website: string | null }
) {
  const first = (prospect.contact_name ?? "").trim().split(/\s+/)[0];
  const values: Record<string, string> = {
    "{saludo}": first ? `Hola, ${first}` : "Hola",
    "{empresa}": prospect.name,
    "{contacto}": first || "",
    "{sector}": (prospect.sector ?? "").toLowerCase(),
    "{ciudad}": prospect.city ?? "",
    "{web}": prospect.website ?? "",
  };
  return template.replace(/\{(saludo|empresa|contacto|sector|ciudad|web)\}/g, (match) => values[match] ?? match);
}

/** Enlaces ya personalizados para contactar a una empresa (WhatsApp y email uno a uno). */
export function contactLinks(
  prospect: { name: string; contact_name: string | null; sector: string | null; city: string | null; website: string | null; phone: string | null; email: string | null },
  templates: ProspectTemplates
) {
  const number = whatsappNumber(prospect.phone);
  return {
    whatsapp: number ? `https://wa.me/${number}?text=${encodeURIComponent(fillTemplate(templates.whatsapp, prospect))}` : null,
    email: prospect.email
      ? `mailto:${encodeURIComponent(prospect.email).replace("%40", "@")}?subject=${encodeURIComponent(fillTemplate(templates.emailSubject, prospect))}&body=${encodeURIComponent(fillTemplate(templates.emailBody, prospect))}`
      : null,
  };
}
