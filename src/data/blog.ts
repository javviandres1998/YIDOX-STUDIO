/** Datos del blog que se pueden usar en el navegador y en el servidor. */
export const BLOG_TONES = [
  { id: "coral", label: "Coral", color: "#ff6b4a" },
  { id: "teal", label: "Turquesa", color: "#2dd4bf" },
  { id: "indigo", label: "Índigo", color: "#6366f1" },
  { id: "sand", label: "Arena", color: "#b8a88a" },
] as const;
export type BlogTone = (typeof BLOG_TONES)[number]["id"];

export const BLOG_AUTHOR = {
  name: "Javier Andrés",
  role: "Fundador de Yidox Studio",
  bio: "Monta webs, CRM a medida y automatizaciones con IA para pymes de Barcelona y alrededores desde Martorell.",
};

export function toneColor(tone: string) {
  return BLOG_TONES.find((item) => item.id === tone)?.color ?? BLOG_TONES[0].color;
}

/** "Cuánto cuesta una web" → "cuanto-cuesta-una-web" */
export function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Minutos de lectura (unas 220 palabras por minuto). */
export function readingMinutes(body: string) {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function wordCount(body: string) {
  return body.trim().split(/\s+/).filter(Boolean).length;
}

export function formatPostDate(iso: string | null, locale: string = "es-ES") {
  if (!iso) return "";
  const date = new Date(iso.includes("T") ? iso : `${iso.replace(" ", "T")}Z`);
  return date.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" });
}

export function readingMinutesFromWords(words: number) {
  return Math.max(1, Math.round(words / 220));
}
