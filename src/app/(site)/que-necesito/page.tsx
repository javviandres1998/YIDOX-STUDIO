import type { Metadata } from "next";
import { Eyebrow } from "@/components/Eyebrow";
import { Quiz } from "@/components/quiz/Quiz";
import { siteConfig } from "@/lib/site-config";

const title = "¿Qué necesita tu negocio? Test gratis en 1 minuto";
const description =
  "Responde 5 preguntas y descubre qué te conviene: web, CRM a medida o automatizaciones con IA, con precio orientativo. Gratis y sin compromiso.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${siteConfig.domain}/que-necesito` },
  openGraph: {
    title,
    description,
    url: `${siteConfig.domain}/que-necesito`,
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function QueNecesitoPage() {
  return (
    <section className="bg-brand-mist px-6 pb-24 pt-32 sm:pb-32 sm:pt-40">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow className="justify-center">Test gratis · 1 minuto</Eyebrow>
          <h1 className="mt-4 text-balance font-heading text-4xl font-medium leading-tight sm:text-5xl">
            ¿Qué necesita tu negocio?
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">
            Cinco preguntas rápidas y te decimos qué te conviene y cuánto cuesta, sin rodeos.
          </p>
        </div>
        <div className="mt-12">
          <Quiz />
        </div>
      </div>
    </section>
  );
}
