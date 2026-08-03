import { siteConfig } from "@/lib/site-config";
import type { Automation } from "@/data/automations";

export function buildOrganizationJsonLd() {
  const sameAs = [siteConfig.social.linkedin, siteConfig.social.instagram, siteConfig.social.x].filter(
    (url): url is string => Boolean(url)
  );

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.domain,
    logo: `${siteConfig.domain}/yidox_studio_logo.svg`,
    description: siteConfig.description,
    email: siteConfig.contact.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: siteConfig.contact.city,
      addressRegion: siteConfig.contact.region,
      addressCountry: siteConfig.contact.countryCode,
    },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildServiceJsonLd(automation: Pick<Automation, "title" | "description" | "slug">) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: automation.title,
    name: automation.title,
    description: automation.description,
    provider: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.domain,
    },
    areaServed: "ES",
    url: `${siteConfig.domain}/#automatizaciones-${automation.slug}`,
  };
}

/**
 * Serializa a JSON de forma segura para incrustar en un <script type="application/ld+json">:
 * escapa "<" para que una cadena que contenga literalmente "</script>" no pueda
 * cerrar la etiqueta antes de tiempo.
 */
export function safeJsonLdStringify(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
