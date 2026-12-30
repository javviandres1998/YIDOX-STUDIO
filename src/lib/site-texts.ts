import "server-only";
import { getDb, getEnv } from "@/lib/db";
import { baseContent, clearTextCache, fileTranslation, listTextPaths, TEXT_GROUPS } from "@/i18n/content";
import { getText } from "@/i18n/paths";
import { LOCALES, type Locale } from "@/i18n/config";

export type TextRow = {
  path: string;
  /** Texto de serie (el que trae la web) en cada idioma. */
  defaults: Record<Locale, string>;
  /** Texto cambiado desde el CRM, si lo hay. */
  overrides: Partial<Record<Locale, string>>;
  /** Idiomas marcados como «revisar traducción». */
  review: Locale[];
};

type DbRow = { lang: Locale; path: string; value: string; needs_review: number };

/** Texto de serie de una ruta en un idioma. */
export function defaultText(path: string, lang: Locale): string {
  const spanish = String(getText(baseContent(), path) ?? "");
  return lang === "es" ? spanish : (fileTranslation(lang, path) ?? spanish);
}

export function groupOf(path: string) {
  return TEXT_GROUPS.find((group) => group.prefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}.`)));
}

async function loadRows(): Promise<DbRow[]> {
  try {
    const db = await getDb();
    const { results } = await db.prepare("SELECT lang, path, value, needs_review FROM site_texts").all<DbRow>();
    return results;
  } catch {
    return [];
  }
}

/** Todos los textos con su estado, para la pantalla del CRM. */
export async function listTextRows(): Promise<TextRow[]> {
  const rows = await loadRows();
  const byPath = new Map<string, DbRow[]>();
  for (const row of rows) byPath.set(row.path, [...(byPath.get(row.path) ?? []), row]);
  return listTextPaths().map((path) => {
    const saved = byPath.get(path) ?? [];
    const defaults = Object.fromEntries(LOCALES.map((lang) => [lang, defaultText(path, lang)])) as Record<Locale, string>;
    const overrides: Partial<Record<Locale, string>> = {};
    for (const row of saved) overrides[row.lang] = row.value;
    return { path, defaults, overrides, review: saved.filter((row) => row.needs_review).map((row) => row.lang) };
  });
}

/** Número de textos con alguna traducción por revisar (para el aviso del menú). */
export async function countTextsToReview(): Promise<number> {
  try {
    const db = await getDb();
    const row = await db.prepare("SELECT COUNT(DISTINCT path) AS n FROM site_texts WHERE needs_review = 1").first<{ n: number }>();
    return row?.n ?? 0;
  } catch {
    return 0;
  }
}

/**
 * Guarda un texto. Si queda igual que el de serie se borra el cambio.
 * Si cambia el español, el catalán y el inglés quedan marcados para revisar.
 */
export async function saveText(path: string, lang: Locale, value: string) {
  const db = await getDb();
  const current = await db.prepare("SELECT value FROM site_texts WHERE lang = ? AND path = ?").bind(lang, path).first<{ value: string }>();
  const previous = current?.value ?? defaultText(path, lang);
  const changed = previous !== value;

  if (value === defaultText(path, lang)) {
    await db.prepare("DELETE FROM site_texts WHERE lang = ? AND path = ?").bind(lang, path).run();
  } else {
    await db
      .prepare(
        `INSERT INTO site_texts (lang, path, value, needs_review, updated_at) VALUES (?, ?, ?, 0, datetime('now'))
         ON CONFLICT (lang, path) DO UPDATE SET value = excluded.value, needs_review = 0, updated_at = excluded.updated_at`
      )
      .bind(lang, path, value)
      .run();
  }

  if (lang === "es" && changed) {
    for (const other of LOCALES.filter((item) => item !== "es")) {
      await db
        .prepare(
          `INSERT INTO site_texts (lang, path, value, needs_review, updated_at) VALUES (?, ?, ?, 1, datetime('now'))
           ON CONFLICT (lang, path) DO UPDATE SET needs_review = 1, updated_at = excluded.updated_at`
        )
        .bind(other, path, defaultText(path, other))
        .run();
    }
  }
  clearTextCache();
}

/** Quita el cambio del CRM: vuelve el texto de serie. */
export async function resetText(path: string, lang: Locale) {
  const db = await getDb();
  await db.prepare("DELETE FROM site_texts WHERE lang = ? AND path = ?").bind(lang, path).run();
  clearTextCache();
}

/** Da por buena la traducción tal y como está. */
export async function markReviewed(path: string, lang: Locale) {
  const db = await getDb();
  await db.prepare("UPDATE site_texts SET needs_review = 0 WHERE lang = ? AND path = ?").bind(lang, path).run();
  // Si el valor guardado es el de serie, no hace falta guardarlo.
  await db.prepare("DELETE FROM site_texts WHERE lang = ? AND path = ? AND value = ?").bind(lang, path, defaultText(path, lang)).run();
  clearTextCache();
}

/* ------------------------------------------------------------------ traducción con IA */

const LANGUAGE_NAMES: Record<Exclude<Locale, "es">, string> = {
  en: "English (natural, for a US and international audience; use € before amounts, e.g. €1,990)",
  ca: "Catalan (català central, natural, as written in Barcelona)",
};

const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

/**
 * Traduce un texto del español con la IA de Cloudflare. Conserva las marcas {así},
 * el Markdown y los enlaces. No guarda nada: devuelve la propuesta.
 */
export async function translateWithAi(text: string, lang: Exclude<Locale, "es">): Promise<string> {
  if (!text.trim()) return "";
  const env = await getEnv();
  const result = (await env.AI.run(MODEL, {
    messages: [
      {
        role: "system",
        content:
          `You translate website copy for Yidox Studio, a small AI and web agency in Martorell (Barcelona), from Spanish into ${LANGUAGE_NAMES[lang]}. ` +
          "Rules: keep every placeholder in curly braces exactly as it is (e.g. {name}, {price}); keep Markdown, line breaks, links and URLs; " +
          "keep brand and product names (Yidox Studio, n8n, WhatsApp, CRM); keep the tone friendly, clear and direct; " +
          "reply with the translation only, with no quotes, notes or explanations.",
      },
      { role: "user", content: text },
    ],
    max_tokens: Math.min(4096, Math.ceil(text.length / 2) + 256),
    temperature: 0.2,
  })) as { response?: string };
  const translated = (result.response ?? "").trim();
  if (!translated) throw new Error("La IA no ha devuelto ninguna traducción.");
  return translated;
}

/** Traduce un texto largo (un artículo) por apartados, para no pasarse del límite de la IA. */
export async function translateLongWithAi(text: string, lang: Exclude<Locale, "es">): Promise<string> {
  const chunks: string[] = [];
  for (const part of text.split(/\n(?=## )/)) {
    const last = chunks.at(-1);
    if (last !== undefined && last.length + part.length < 3500) chunks[chunks.length - 1] = `${last}\n${part}`;
    else chunks.push(part);
  }
  const out: string[] = [];
  for (const chunk of chunks) out.push(chunk.trim() ? await translateWithAi(chunk, lang) : chunk);
  return out.join("\n\n");
}
