import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { Services } from "@/components/Services";
import { WhyAI } from "@/components/WhyAI";
import { AutomationsGallery } from "@/components/AutomationsGallery";
import { Process } from "@/components/Process";
import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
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
      <Services />
      <WhyAI />
      <AutomationsGallery />
      <Process />
      <About />
      <Contact />
    </>
  );
}
