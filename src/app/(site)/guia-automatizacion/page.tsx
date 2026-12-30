import type { Metadata } from "next";
import { Eyebrow } from "@/components/Eyebrow";
import { GuideCover } from "@/components/guide/GuideCover";
import { GuideForm } from "@/components/guide/GuideForm";
import { MAIN_GUIDE } from "@/data/guides";
import { siteConfig } from "@/lib/site-config";

const title = "Guía gratis: 10 tareas que tu pyme puede automatizar";
const description =
  "Descarga gratis la guía de Yidox Studio: 10 tareas que una pyme puede automatizar este año, con ejemplos reales, tiempo que ahorras y precio orientativo.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${siteConfig.domain}${MAIN_GUIDE.landing}` },
  openGraph: { title, description, url: `${siteConfig.domain}${MAIN_GUIDE.landing}`, siteName: siteConfig.name, locale: siteConfig.locale, type: "website" },
  robots: { index: true, follow: true },
};

const INSIDE = [
  "Las 10 tareas que más tiempo quitan en una pyme: mensajes, citas, pedidos, presupuestos, facturas, cobros…",
  "Qué pasa hoy y qué cambia al automatizar cada una, con un ejemplo real",
  "Cuánto tiempo te puede devolver cada tarea y cuánto cuesta ponerla en marcha",
  "Dos casos reales de negocios de Martorell y una tabla con lo que más conviene a cada sector",
  "Una hoja para marcar las tuyas y saber por cuál empezar",
];

export default async function GuidePage({ searchParams }: { searchParams: Promise<{ enlace?: string }> }) {
  const { enlace } = await searchParams;
  return (
    <section className="bg-brand-mist px-6 pb-24 pt-32 sm:pb-32 sm:pt-40">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
        <div className="mx-auto w-full max-w-[16rem] sm:max-w-xs lg:order-2 lg:max-w-sm">
          <GuideCover />
        </div>
        <div className="lg:order-1">
          <Eyebrow>Guía gratuita · PDF de {MAIN_GUIDE.pages} páginas</Eyebrow>
          <h1 className="mt-4 text-balance font-heading text-4xl font-medium leading-tight sm:text-5xl">{MAIN_GUIDE.title}</h1>
          <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">
            Sin tecnicismos: qué se puede automatizar en tu negocio, cuánto tiempo recuperas y cuánto cuesta.
          </p>
          <ul className="mt-6 flex flex-col gap-2.5 text-sm sm:text-base">
            {INSIDE.map((item) => (
              <li key={item} className="flex gap-3 leading-relaxed">
                <span className="mt-0.5 font-semibold text-brand-accent" aria-hidden="true">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-3xl border border-black/10 bg-brand-surface p-6 sm:p-8">
            {enlace === "no-valido" && (
              <p className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
                Ese enlace de descarga no es válido. Déjanos tu email y te enviamos uno nuevo.
              </p>
            )}
            <GuideForm />
          </div>
        </div>
      </div>
    </section>
  );
}
