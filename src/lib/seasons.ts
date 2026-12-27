/**
 * Fechas especiales de la web (Navidad, Reyes, Black Friday…). Lógica pura:
 * se usa en el servidor (qué tema toca hoy) y en el CRM (mostrar las fechas).
 */

export const EFFECTS = {
  nieve: "Nieve cayendo",
  reyes: "Pasan los Reyes Magos",
  fuegos: "Fuegos artificiales",
  corazones: "Corazones flotando",
  rosas: "Rosas y libros cayendo",
  murcielagos: "Murciélagos volando",
  porcentajes: "Porcentajes cayendo + descuentos",
} as const;

export type EffectId = keyof typeof EFFECTS;

export type Season = {
  slug: string;
  name: string;
  effect: EffectId;
  /** MM-DD; null en las fechas que cambian cada año (Black Friday). */
  startMd: string | null;
  endMd: string | null;
  enabled: boolean;
};

export type ActiveSeason = { slug: string; name: string; effect: EffectId };

/** Fecha de hoy en España como YYYY-MM-DD. */
export function todayInSpain(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(now);
}

function iso(date: Date) {
  return date.toISOString().slice(0, 10);
}

/** Black Friday: el viernes después del cuarto jueves de noviembre. */
export function blackFridayDate(year: number): Date {
  const nov1 = new Date(Date.UTC(year, 10, 1));
  const firstThursday = 1 + ((4 - nov1.getUTCDay() + 7) % 7);
  return new Date(Date.UTC(year, 10, firstThursday + 21 + 1));
}

/** Semana del Black Friday: del lunes anterior al Cyber Monday. */
export function blackFridayRange(year: number): { start: string; end: string } {
  const friday = blackFridayDate(year);
  const start = new Date(friday);
  start.setUTCDate(friday.getUTCDate() - 4);
  const end = new Date(friday);
  end.setUTCDate(friday.getUTCDate() + 3);
  return { start: iso(start), end: iso(end) };
}

/** Rango real (YYYY-MM-DD) de una fecha especial que contiene o sigue a `today`. */
export function seasonRange(season: Season, today: string): { start: string; end: string } | null {
  const year = Number(today.slice(0, 4));
  if (season.slug === "blackfriday") {
    const thisYear = blackFridayRange(year);
    return today > thisYear.end ? blackFridayRange(year + 1) : thisYear;
  }
  if (!season.startMd || !season.endMd) return null;
  const wraps = season.endMd < season.startMd; // p. ej. 31/12 → 01/01
  // Si cruza de año y hoy está en la parte de enero, el inicio fue el año pasado.
  const md = today.slice(5);
  const startYear = wraps && md <= season.endMd ? year - 1 : year;
  let start = `${startYear}-${season.startMd}`;
  let end = `${wraps ? startYear + 1 : startYear}-${season.endMd}`;
  if (today > end) {
    start = `${startYear + 1}-${season.startMd}`;
    end = `${wraps ? startYear + 2 : startYear + 1}-${season.endMd}`;
  }
  return { start, end };
}

function lengthInDays(range: { start: string; end: string }) {
  return (Date.parse(range.end) - Date.parse(range.start)) / 86_400_000;
}

/**
 * Fecha especial activa hoy. Si se solapan dos, gana la más corta
 * (Nochevieja manda sobre Navidad aunque las dos estén activas).
 */
export function pickActiveSeason(seasons: Season[], today: string): ActiveSeason | null {
  const active = seasons
    .filter((season) => season.enabled)
    .map((season) => ({ season, range: seasonRange(season, today) }))
    .filter((entry): entry is { season: Season; range: { start: string; end: string } } =>
      Boolean(entry.range && entry.range.start <= today && today <= entry.range.end)
    )
    .sort((a, b) => lengthInDays(a.range) - lengthInDays(b.range));
  const winner = active[0]?.season;
  return winner ? { slug: winner.slug, name: winner.name, effect: winner.effect } : null;
}

/** "12-01" → "01/12" para mostrarlo en el CRM. */
export function mdToDisplay(md: string | null) {
  if (!md) return "";
  const [month, day] = md.split("-");
  return `${day}/${month}`;
}

/** "1/12" → "12-01". Devuelve null si no es una fecha válida. */
export function displayToMd(value: string): string | null {
  const match = value.trim().match(/^(\d{1,2})\/(\d{1,2})$/);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12 || day < 1) return null;
  const daysInMonth = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  if (day > daysInMonth) return null;
  return `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** "2026-12-01" → "1 dic 2026". */
export function formatIsoDate(value: string) {
  return new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${value}T00:00:00Z`)
  );
}
