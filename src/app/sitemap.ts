import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { clientCases } from "@/data/cases";
import { sectors } from "@/data/sectors";
import { servicePages } from "@/data/services";
import { getPublishedPosts } from "@/lib/blog";

// Se genera en cada petición para incluir los artículos recién publicados.
export const dynamic = "force-dynamic";

function toDate(value: string | null) {
  return value ? new Date(value.includes("T") ? value : `${value.replace(" ", "T")}Z`) : new Date();
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const posts = await getPublishedPosts(500);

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
    ...servicePages.map((service) => ({
      url: `${siteConfig.domain}/servicios/${service.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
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
      url: `${siteConfig.domain}/que-necesito`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteConfig.domain}/guia-automatizacion`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteConfig.domain}/blog`,
      lastModified: posts[0] ? toDate(posts[0].published_at) : now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...posts.map((post) => ({
      url: `${siteConfig.domain}/blog/${post.slug}`,
      lastModified: toDate(post.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.7,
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
