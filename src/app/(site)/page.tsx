import { Fragment } from "react";
import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { Services } from "@/components/Services";
import { AutomationFlow } from "@/components/AutomationFlow";
import { ClientCases } from "@/components/ClientCases";
import { Pricing } from "@/components/Pricing";
import { Process } from "@/components/Process";
import { Contact } from "@/components/Contact";
import { Team } from "@/components/Team";
import { Testimonials } from "@/components/Testimonials";
import { getPublishedTestimonials } from "@/lib/reviews";
import { getPublishedPosts } from "@/lib/blog";
import { BlogTeaser } from "@/components/blog/BlogTeaser";
import { GuideBand } from "@/components/guide/GuideBand";
import { connection } from "next/server";
import { siteConfig } from "@/lib/site-config";
import { getPublicSiteState } from "@/lib/site-state";
import type { HomeSectionId } from "@/data/home-sections";

export async function generateMetadata(): Promise<Metadata> {
  const title = siteConfig.title;
  const description = siteConfig.description;

  return {
    // absolute: el título ya lleva la marca; sin esto la plantilla la repetía al final.
    title: { absolute: title },
    description,
    alternates: { canonical: siteConfig.domain },
    keywords: [
      "Yidox Studio",
      "inteligencia artificial",
      "agencia de inteligencia artificial",
      "automatización IA para empresas",
      "IA para pequeñas empresas",
      "automatizaciones n8n",
    ],
    openGraph: {
      title,
      description,
      url: siteConfig.domain,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: { index: true, follow: true },
  };
}

export default async function Home() {
  // La portada se genera en cada visita: el orden de secciones y los descuentos se cambian desde el CRM.
  await connection();
  const [{ sections, discounts }, testimonials, posts] = await Promise.all([
    getPublicSiteState(),
    getPublishedTestimonials(),
    getPublishedPosts(3),
  ]);

  const blocks: Record<HomeSectionId, React.ReactNode> = {
    servicios: <Services />,
    "como-funciona": <AutomationFlow />,
    clientes: <ClientCases />,
    opiniones: <Testimonials items={testimonials} />,
    precios: <Pricing discounts={discounts} />,
    proceso: <Process />,
    blog: <BlogTeaser posts={posts} />,
    guia: <GuideBand />,
    contacto: <Contact />,
    equipo: <Team />,
  };

  return (
    <>
      <Hero />
      {sections
        .filter((section) => section.visible)
        .map((section) => (
          <Fragment key={section.id}>{blocks[section.id]}</Fragment>
        ))}
    </>
  );
}
