/**
 * Idiomas de la web pública. El español va sin prefijo (/servicios/…); el catalán y el
 * inglés, con el suyo (/ca/servicios/…, /en/servicios/…). El CRM sigue solo en español.
 */
export const LOCALES = ["es", "ca", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "es";

/** Cookie con el idioma elegido en el selector (la portada redirige según ella). */
export const LOCALE_COOKIE = "yx-lang";

export const LOCALE_NAMES: Record<Locale, string> = { es: "Español", ca: "Català", en: "English" };
export const LOCALE_SHORT: Record<Locale, string> = { es: "ES", ca: "CA", en: "EN" };
export const OG_LOCALE: Record<Locale, string> = { es: "es_ES", ca: "ca_ES", en: "en_US" };
/** Para fechas y números. */
export const INTL_LOCALE: Record<Locale, string> = { es: "es-ES", ca: "ca-ES", en: "en-GB" };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function toLocale(value: unknown): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** Dirección de una página en un idioma: localePath("en", "/servicios/x") → "/en/servicios/x". */
export function localePath(lang: Locale, path: string): string {
  if (lang === DEFAULT_LOCALE) return path;
  if (path === "/" || path === "") return `/${lang}`;
  if (path.startsWith("/#")) return `/${lang}${path.slice(1)}`;
  return `/${lang}${path}`;
}

/** Quita el idioma de una dirección: "/en/blog" → { lang: "en", path: "/blog" }. */
export function splitLocale(pathname: string): { lang: Locale; path: string } {
  const match = pathname.match(/^\/(ca|en|es)(?=\/|$)(.*)$/);
  if (!match) return { lang: DEFAULT_LOCALE, path: pathname || "/" };
  return { lang: match[1] as Locale, path: match[2] || "/" };
}

/** Rellena "{nombre}" en un texto: fmt("Hola {name}", { name: "Ana" }). */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));
}

/** Precio en euros según el idioma: 1.990 € (es, ca) o €1,990 (en). */
export function formatPrice(value: number, lang: Locale): string {
  if (lang === "en") return `€${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
  return `${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} €`;
}

/** "29 €/mes", "29 €/mes" (ca) o "€29/month". */
export function formatMonthly(value: number, lang: Locale): string {
  if (lang === "en") return `€${value}/month`;
  return `${value} €/mes`;
}
