import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { Services } from "@/components/Services";
import { AutomationFlow } from "@/components/AutomationFlow";
import { ClientCases } from "@/components/ClientCases";
import { Clients } from "@/components/Clients";
import { Pricing } from "@/components/Pricing";
import { Process } from "@/components/Process";
import { Contact } from "@/components/Contact";
import { Team } from "@/components/Team";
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
      <AutomationFlow />
      <ClientCases />
      <Clients />
      <Pricing />
      <Process />
      <Contact />
      <Team />
    </>
  );
}
