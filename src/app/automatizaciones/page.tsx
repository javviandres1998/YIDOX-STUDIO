import type { Metadata } from "next";
import { AutomationsGallery } from "@/components/AutomationsGallery";
import { CtaBand } from "@/components/CtaBand";
import { Eyebrow } from "@/components/Eyebrow";
import { siteConfig } from "@/lib/site-config";

const title = "Automatizaciones con n8n e IA: casos reales";
const description =
  "Flujos de n8n reales construidos por Yidox Studio: agentes de IA por WhatsApp, leads de la web al CRM, recordatorios de citas, seguimiento de clientes y más.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${siteConfig.domain}/automatizaciones` },
  openGraph: {
    title,
    description,
    url: `${siteConfig.domain}/automatizaciones`,
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function AutomatizacionesPage() {
  return (
    <>
      <header className="px-6 pt-36 sm:pt-40">
        <div className="mx-auto max-w-6xl">
          <Eyebrow>Automatizaciones</Eyebrow>
          <h1 className="mt-4 max-w-3xl text-balance font-heading text-4xl font-medium leading-tight sm:text-5xl">
            Automatizaciones reales que ya están ahorrando trabajo
          </h1>
        </div>
      </header>
      <AutomationsGallery />
      <CtaBand heading="¿Alguno de estos casos se parece a lo que necesita tu empresa?" />
    </>
  );
}
