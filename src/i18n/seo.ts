import type { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";
import { LOCALES, OG_LOCALE, localePath, type Locale } from "@/i18n/config";

/** Dirección completa de una página en un idioma. */
export function absoluteUrl(lang: Locale, path: string) {
  const local = localePath(lang, path);
  return `${siteConfig.domain}${local === "/" ? "" : local}`;
}

/** Enlaces hreflang: la misma página en cada idioma (por defecto, en los tres). */
export function languageAlternates(path: string, langs: readonly Locale[] = LOCALES) {
  const languages: Record<string, string> = {};
  for (const lang of langs) languages[lang] = absoluteUrl(lang, path);
  languages["x-default"] = absoluteUrl("es", path);
  return languages;
}

/** Metadatos comunes de una página: título, descripción, canonical, hreflang y Open Graph. */
export function pageMetadata(input: {
  lang: Locale;
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  type?: "website" | "article";
  langs?: readonly Locale[];
  absoluteTitle?: boolean;
  extra?: Partial<Metadata>;
}): Metadata {
  const url = absoluteUrl(input.lang, input.path);
  // Google corta los títulos a unos 60-65 caracteres: si con " | Yidox Studio" no cabe, se quita la marca.
  const withBrand = `${input.title} | ${siteConfig.name}`;
  const absolute = input.absoluteTitle || withBrand.length > 65;
  return {
    title: absolute ? { absolute: input.title } : input.title,
    description: input.description,
    keywords: input.keywords,
    alternates: { canonical: url, languages: languageAlternates(input.path, input.langs) },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: siteConfig.name,
      locale: OG_LOCALE[input.lang],
      type: input.type ?? "website",
    },
    twitter: { card: "summary_large_image", title: input.title, description: input.description },
    robots: { index: true, follow: true },
    ...input.extra,
  };
}
