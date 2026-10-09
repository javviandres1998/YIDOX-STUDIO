import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { Services } from "@/components/Services";
import { WhyAI } from "@/components/WhyAI";
import { AutomationsGallery } from "@/components/AutomationsGallery";
import { Process } from "@/components/Process";
import { Intro } from "@/components/Intro";
import { Clients } from "@/components/Clients";
import { Team } from "@/components/Team";
import { Contact } from "@/components/Contact";
import { CtaBand } from "@/components/CtaBand";
import { siteConfig } from "@/lib/site-config";

export async function generateMetadata(): Promise<Metadata> {
  const title = siteConfig.title;
  const description = siteConfig.description;

  return {
    title,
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

export default function Home() {
  return (
    <>
      <Hero />
      <Intro />
      <Services />
      <Clients />
      <WhyAI />
      <CtaBand heading="¿Reconoces alguna de estas tareas en tu día a día? Hablemos de cómo automatizarla." />
      <AutomationsGallery />
      <CtaBand heading="¿Alguno de estos casos se parece a lo que necesita tu empresa?" />
      <Process />
      <Contact />
      <Team />
    </>
  );
}
