import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { clientCases } from "@/data/cases";
import { sectors } from "@/data/sectors";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: siteConfig.domain,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteConfig.domain}/automatizaciones`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...sectors.map((sector) => ({
      url: `${siteConfig.domain}/sectores/${sector.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    ...clientCases.map((item) => ({
      url: `${siteConfig.domain}/casos/${item.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: `${siteConfig.domain}/aviso-legal`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteConfig.domain}/privacidad`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteConfig.domain}/cookies`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
