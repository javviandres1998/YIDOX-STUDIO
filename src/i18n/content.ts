import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { BASE } from "@/i18n/base";
import { getDb } from "@/lib/db";
import { setText, textPaths } from "@/i18n/paths";
import type { Locale } from "@/i18n/config";
import en from "@/i18n/translations/en.json";
import ca from "@/i18n/translations/ca.json";

export type Content = typeof BASE;

const TRANSLATIONS: Record<Exclude<Locale, "es">, Record<string, string>> = { en, ca };

/** Grupos de textos tal y como se ven en el CRM. */
export const TEXT_GROUPS: { id: string; label: string; prefixes: string[] }[] = [
  { id: "portada", label: "Portada", prefixes: ["ui.meta", "ui.hero", "ui.heroChat", "ui.services", "ui.flow", "ui.clients", "ui.testimonials", "ui.team", "founder", "ui.process", "process"] },
  { id: "menu", label: "Menú, pie y botones", prefixes: ["ui.nav", "ui.footer", "ui.common", "ui.extras"] },
  { id: "precios", label: "Precios y contacto", prefixes: ["ui.pricing", "pricing", "ui.contact", "ui.api"] },
  { id: "servicios", label: "Páginas de servicio", prefixes: ["ui.servicePage", "services"] },
  { id: "sectores", label: "Páginas de sector", prefixes: ["ui.sectorPage", "sectors"] },
  { id: "zonas", label: "Páginas por pueblo", prefixes: ["ui.townPage", "towns"] },
  { id: "casos", label: "Casos de clientes", prefixes: ["ui.casePage", "cases"] },
  { id: "automatizaciones", label: "Automatizaciones", prefixes: ["ui.automationsPage", "automations"] },
  { id: "test", label: "Test «¿Qué necesito?»", prefixes: ["ui.quizPage", "ui.quiz", "quiz"] },
  { id: "guia", label: "Guía gratuita y su email", prefixes: ["ui.guide", "ui.emails.guide"] },
  { id: "calculadora", label: "Calculadora y su email", prefixes: ["ui.calculator", "ui.emails.calculator"] },
  { id: "reservas", label: "Reservas y asistente", prefixes: ["ui.booking", "ui.chat"] },
  { id: "blog", label: "Blog", prefixes: ["ui.blog"] },
  { id: "legal", label: "Páginas legales", prefixes: ["ui.legal"] },
];

/** Todas las rutas de texto editables, con su texto en español. */
export function listTextPaths(): string[] {
  return textPaths(BASE);
}

export function baseContent(): Content {
  return BASE;
}

/** Traducción de serie (la del archivo) de una ruta, sin los cambios del CRM. */
export function fileTranslation(lang: Locale, path: string): string | undefined {
  return lang === "es" ? undefined : TRANSLATIONS[lang][path];
}

/* ------------------------------------------------------------------ cambios del CRM */

type Override = { path: string; value: string };
const OVERRIDE_TTL_MS = 15_000;
const overrideCache = new Map<Locale, { at: number; rows: Override[] }>();

async function loadOverrides(lang: Locale): Promise<Override[]> {
  const cached = overrideCache.get(lang);
  if (cached && Date.now() - cached.at < OVERRIDE_TTL_MS) return cached.rows;
  try {
    const db = await getDb();
    const { results } = await db.prepare("SELECT path, value FROM site_texts WHERE lang = ?").bind(lang).all<Override>();
    overrideCache.set(lang, { at: Date.now(), rows: results });
    return results;
  } catch (error) {
    // Sin la tabla (o sin base de datos) la web sigue con los textos de serie.
    console.error("[i18n] No se pudieron leer los textos del CRM:", error);
    return cached?.rows ?? [];
  }
}

/** Tras guardar en el CRM, para que el cambio se vea al momento en este servidor. */
export function clearTextCache() {
  overrideCache.clear();
}

/** Textos de la web en un idioma. Se calcula una vez por visita. */
export const getContent = cache(async (lang: Locale): Promise<Content> => {
  await connection();
  const content = structuredClone(BASE);
  if (lang !== "es") {
    for (const [path, value] of Object.entries(TRANSLATIONS[lang])) setText(content, path, value);
  }
  for (const { path, value } of await loadOverrides(lang)) setText(content, path, value);
  return content;
});
