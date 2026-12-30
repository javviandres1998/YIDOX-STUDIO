import Image from "next/image";
import Link from "next/link";
import { Eyebrow } from "@/components/Eyebrow";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import type { ClientCase } from "@/data/cases";
import { localePath, type Locale } from "@/i18n/config";
import type { Content } from "@/i18n/content";

export const TONE_BAR: Record<ClientCase["tone"], string> = {
  coral: "bg-brand-coral",
  teal: "bg-brand-teal",
  indigo: "bg-brand-indigo",
};

/** Sección de la home con los proyectos de clientes; cada tarjeta lleva a /casos/<slug>. */
export function ClientCases({ lang, t }: { lang: Locale; t: Content }) {
  const c = t.ui.clients;
  return (
    <section id="clientes" className="bg-brand-paper px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <RevealOnScroll>
          <Eyebrow>{c.eyebrow}</Eyebrow>
          <h2 className="mt-4 max-w-3xl text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
            {c.title}
          </h2>
          <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">
            {c.lead}
          </p>
        </RevealOnScroll>

        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
          {t.cases.map((item, index) => (
            <RevealOnScroll key={item.slug} delay={index * 0.08}>
              <Link
                href={localePath(lang, `/casos/${item.slug}`)}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-brand-surface transition-shadow duration-200 hover:shadow-lg"
              >
                <span className={`h-1.5 w-full ${TONE_BAR[item.tone]}`} aria-hidden="true" />
                <div className="relative aspect-[16/10] overflow-hidden border-b border-black/5">
                  <Image
                    src={item.images[0].src}
                    alt={item.images[0].alt}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-muted">
                    {item.sector} · {item.location.split(" ")[0]}
                  </p>
                  <h3 className="mt-2 font-heading text-xl font-medium leading-snug">{item.client}</h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-brand-muted">{item.summary}</p>
                  <span className="mt-6 text-sm font-semibold text-brand-ink underline decoration-brand-coral decoration-2 underline-offset-4 group-hover:text-brand-indigo-deep">
                    {t.ui.common.seeCase}
                  </span>
                </div>
              </Link>
            </RevealOnScroll>
          ))}
        </div>

        <RevealOnScroll delay={0.1}>
          <div id="sectores" className="mt-14 flex scroll-mt-28 flex-col gap-4 rounded-2xl border border-black/10 bg-brand-surface p-6 sm:flex-row sm:items-center sm:gap-6 sm:p-7">
            <p className="flex-none font-heading text-base font-medium">{c.sectorsPrompt}</p>
            <ul className="flex flex-wrap gap-2">
              {t.sectors.map((sector) => (
                <li key={sector.slug}>
                  <Link
                    href={localePath(lang, `/sectores/${sector.slug}`)}
                    className="inline-flex items-center rounded-full border border-black/15 px-4 py-2 text-sm font-medium transition-colors hover:border-brand-indigo-deep hover:text-brand-indigo-deep"
                  >
                    {sector.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
