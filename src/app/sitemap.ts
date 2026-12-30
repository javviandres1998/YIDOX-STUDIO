import type { MetadataRoute } from "next";
import { clientCases } from "@/data/cases";
import { sectors } from "@/data/sectors";
import { servicePages } from "@/data/services";
import { towns } from "@/data/towns";
import { getPublishedPosts } from "@/lib/blog";
import { getDb } from "@/lib/db";
import { LOCALES, type Locale } from "@/i18n/config";
import { absoluteUrl, languageAlternates } from "@/i18n/seo";

// Se genera en cada petición para incluir los artículos recién publicados.
export const dynamic = "force-dynamic";

type Entry = MetadataRoute.Sitemap[number];

function toDate(value: string | null) {
  return value ? new Date(value.includes("T") ? value : `${value.replace(" ", "T")}Z`) : new Date();
}

/** Una página en cada idioma, enlazadas entre sí con hreflang. */
function localized(
  path: string,
  options: { lastModified: Date; changeFrequency: Entry["changeFrequency"]; priority: number; langs?: readonly Locale[] }
): Entry[] {
  const langs = options.langs ?? LOCALES;
  const languages = languageAlternates(path, langs);
  return langs.map((lang) => ({
    url: absoluteUrl(lang, path),
    lastModified: options.lastModified,
    changeFrequency: options.changeFrequency,
    priority: lang === "es" ? options.priority : Math.round(options.priority * 8) / 10,
    alternates: { languages },
  }));
}

/** Idiomas en que está publicado cada artículo (además del español). */
async function postLanguages(): Promise<Map<number, Locale[]>> {
  const map = new Map<number, Locale[]>();
  try {
    const db = await getDb();
    const { results } = await db
      .prepare("SELECT post_id, lang FROM post_translations WHERE published = 1")
      .all<{ post_id: number; lang: Locale }>();
    for (const row of results) map.set(row.post_id, [...(map.get(row.post_id) ?? []), row.lang]);
  } catch {
    // Sin tabla de traducciones: solo español.
  }
  return map;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [posts, translated] = await Promise.all([getPublishedPosts(500), postLanguages()]);
  const page = (changeFrequency: Entry["changeFrequency"], priority: number) => ({ lastModified: now, changeFrequency, priority });

  return [
    ...localized("/", page("monthly", 1)),
    ...localized("/automatizaciones", page("monthly", 0.8)),
    ...servicePages.flatMap((service) => localized(`/servicios/${service.slug}`, page("monthly", 0.9))),
    ...sectors.flatMap((sector) => localized(`/sectores/${sector.slug}`, page("monthly", 0.9))),
    ...towns.flatMap((town) => localized(`/zonas/${town.slug}`, page("monthly", 0.8))),
    ...clientCases.flatMap((item) => localized(`/casos/${item.slug}`, page("monthly", 0.8))),
    ...localized("/que-necesito", page("monthly", 0.8)),
    ...localized("/reservar", page("monthly", 0.8)),
    ...localized("/guia-automatizacion", page("monthly", 0.8)),
    ...localized("/calculadora", page("monthly", 0.8)),
    ...localized("/blog", {
      lastModified: posts[0] ? toDate(posts[0].published_at) : now,
      changeFrequency: "weekly",
      priority: 0.7,
    }),
    // Cada artículo solo en los idiomas en que tiene traducción publicada.
    ...posts.flatMap((post) =>
      localized(`/blog/${post.slug}`, {
        lastModified: toDate(post.updated_at),
        changeFrequency: "monthly",
        priority: 0.7,
        langs: ["es", ...(translated.get(post.id) ?? [])],
      })
    ),
    ...localized("/aviso-legal", page("yearly", 0.3)),
    ...localized("/privacidad", page("yearly", 0.3)),
    ...localized("/cookies", page("yearly", 0.3)),
  ];
}
