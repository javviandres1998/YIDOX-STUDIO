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
import { getPublicSiteState } from "@/lib/site-state";
import type { HomeSectionId } from "@/data/home-sections";
import { toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";
import { pageMetadata } from "@/i18n/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const { ui } = await getContent(lang);
  return pageMetadata({
    lang,
    path: "/",
    // absoluto: el título ya lleva la marca; sin esto la plantilla la repetía al final.
    title: ui.meta.homeTitle,
    absoluteTitle: true,
    description: ui.meta.homeDescription,
    keywords: ui.meta.homeKeywords,
  });
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = toLocale((await params).lang);
  // La portada se genera en cada visita: el orden de secciones y los descuentos se cambian desde el CRM.
  const [t, { sections, discounts }, testimonials, posts] = await Promise.all([
    getContent(lang),
    getPublicSiteState(),
    getPublishedTestimonials(),
    getPublishedPosts(3, lang),
  ]);

  const blocks: Record<HomeSectionId, React.ReactNode> = {
    servicios: <Services lang={lang} t={t.ui.services} />,
    "como-funciona": <AutomationFlow lang={lang} t={t.ui.flow} />,
    clientes: <ClientCases lang={lang} t={t} />,
    opiniones: <Testimonials items={testimonials} t={t.ui.testimonials} />,
    precios: <Pricing lang={lang} t={t} discounts={discounts} />,
    proceso: <Process t={t} />,
    blog: <BlogTeaser posts={posts} lang={lang} t={t.ui.blog} />,
    guia: <GuideBand lang={lang} t={t} />,
    contacto: <Contact lang={lang} t={t.ui.contact} common={t.ui.common} plans={t.pricing} />,
    equipo: <Team t={t} />,
  };

  return (
    <>
      <Hero lang={lang} t={t.ui.hero} talkToUs={t.ui.common.talkToUs} chat={t.ui.heroChat} plans={t.pricing} />
      {sections
        .filter((section) => section.visible)
        .map((section) => (
          <Fragment key={section.id}>{blocks[section.id]}</Fragment>
        ))}
    </>
  );
}
