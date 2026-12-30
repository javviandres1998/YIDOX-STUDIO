import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaButtons } from "@/components/CtaButtons";
import { Eyebrow } from "@/components/Eyebrow";
import { JsonLd } from "@/components/JsonLd";
import { automations } from "@/data/automations";
import { getClientCase } from "@/data/cases";
import { formatEuros, pricingPlans } from "@/data/pricing";
import { getSector, sectors, type Sector } from "@/data/sectors";
import { siteConfig } from "@/lib/site-config";

export const dynamicParams = false;

export function generateStaticParams() {
  return sectors.map((sector) => ({ slug: sector.slug }));
}

// Para el halo de la cabecera (degradado, sin filter: blur).
const TONE_COLOR: Record<Sector["tone"], string> = { coral: "#ff6b4a", teal: "#2dd4bf", indigo: "#6366f1", sand: "#b8a88a" };

const TONE: Record<Sector["tone"], string> = {
  coral: "bg-brand-coral",
  teal: "bg-brand-teal",
  indigo: "bg-brand-indigo",
  sand: "bg-brand-sand",
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const sector = getSector(slug);
  if (!sector) return {};
  const url = `${siteConfig.domain}/sectores/${sector.slug}`;
  return {
    title: sector.seoTitle,
    description: sector.description,
    keywords: sector.keywords,
    alternates: { canonical: url },
    openGraph: {
      title: sector.seoTitle,
      description: sector.description,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "website",
    },
    twitter: { card: "summary_large_image", title: sector.seoTitle, description: sector.description },
    robots: { index: true, follow: true },
  };
}

export default async function SectorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const sector = getSector(slug);
  if (!sector) notFound();

  const url = `${siteConfig.domain}/sectores/${sector.slug}`;
  const sectorAutomations = sector.automationSlugs
    .map((automationSlug) => automations.find((automation) => automation.slug === automationSlug))
    .filter((automation) => automation !== undefined);
  const clientCase = sector.caseSlug ? getClientCase(sector.caseSlug) : undefined;
  const plan = pricingPlans.find((item) => item.id === sector.recommendedPlan)!;
  const others = sectors.filter((other) => other.slug !== sector.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: sector.seoTitle,
        description: sector.description,
        url,
        serviceType: sector.name,
        provider: { "@type": "Organization", name: siteConfig.name, url: siteConfig.domain },
        areaServed: [
          { "@type": "City", name: "Barcelona" },
          { "@type": "City", name: "Martorell" },
          { "@type": "AdministrativeArea", name: "Baix Llobregat" },
        ],
        offers: {
          "@type": "Offer",
          price: plan.priceFrom,
          priceCurrency: "EUR",
          description: `${plan.name}, desde ${formatEuros(plan.priceFrom)} + ${plan.monthly} €/mes (sin IVA)`,
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: sector.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: siteConfig.domain },
          { "@type": "ListItem", position: 2, name: "Sectores", item: `${siteConfig.domain}/#sectores` },
          { "@type": "ListItem", position: 3, name: sector.name, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <header className="relative overflow-hidden bg-brand-surface px-6 pb-20 pt-36 sm:pt-40">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div
            className="absolute inset-0"
            style={{ backgroundImage: `radial-gradient(circle 24rem at calc(100% - 5rem) 5rem, ${TONE_COLOR[sector.tone]}33, ${TONE_COLOR[sector.tone]}00 100%)` }}
          />
        </div>
        <div className="relative mx-auto max-w-6xl">
          <nav aria-label="Ruta de navegación" className="text-sm text-brand-muted">
            <Link href="/" className="hover:text-brand-ink">Inicio</Link> /{" "}
            <Link href="/#sectores" className="hover:text-brand-ink">Sectores</Link> /{" "}
            <span className="text-brand-ink">{sector.name}</span>
          </nav>
          <Eyebrow className="mt-10">{sector.name} · Barcelona y alrededores</Eyebrow>
          <h1 className="mt-4 max-w-4xl text-balance font-heading text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl">
            {sector.h1}
          </h1>
          <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-brand-muted">{sector.intro}</p>
          <CtaButtons variant="light" align="start" className="mt-10" />
        </div>
      </header>

      <section className="px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">¿Te suena?</h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {sector.pains.map((pain) => (
              <div key={pain.title} className="rounded-2xl border border-black/10 bg-brand-surface p-6">
                <span className={`block h-1 w-10 rounded-full ${TONE[sector.tone]}`} aria-hidden="true" />
                <h3 className="mt-4 font-heading text-lg font-medium leading-snug">{pain.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-muted">{pain.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand-mist px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">Qué montamos</h2>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {sector.solutions.map((solution) => (
              <div key={solution.title} className="rounded-2xl border border-black/5 bg-brand-surface p-6 sm:p-8">
                <h3 className="font-heading text-lg font-medium leading-snug">{solution.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-muted">{solution.description}</p>
              </div>
            ))}
          </div>

          {sector.exampleFlow && (
            <div className="mt-10 rounded-2xl bg-brand-ink p-6 text-brand-paper sm:p-8">
              <h3 className="font-heading text-lg font-medium">{sector.exampleFlow.title}</h3>
              <ol className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-5">
                {sector.exampleFlow.steps.map((step, index) => (
                  <li key={step} className="flex gap-3 md:flex-col">
                    <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-brand-accent font-heading text-sm text-brand-ink">
                      {index + 1}
                    </span>
                    <span className="text-sm leading-relaxed text-brand-paper/80">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </section>

      {clientCase && (
        <section className="px-6 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <Link
              href={`/casos/${clientCase.slug}`}
              className="group grid grid-cols-1 overflow-hidden rounded-2xl border border-black/10 bg-brand-surface transition-shadow hover:shadow-lg lg:grid-cols-2"
            >
              <div className="relative aspect-[16/10] lg:aspect-auto">
                <Image
                  src={clientCase.images[0].src}
                  alt={clientCase.images[0].alt}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover object-top"
                />
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-10">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-muted">Caso real · {clientCase.location}</p>
                <h2 className="mt-3 font-heading text-2xl font-medium sm:text-3xl">{clientCase.client}</h2>
                <p className="mt-4 text-base leading-relaxed text-brand-muted">{clientCase.summary}</p>
                <span className="mt-6 text-sm font-semibold underline decoration-brand-coral decoration-2 underline-offset-4 group-hover:text-brand-indigo-deep">
                  Ver el caso completo
                </span>
              </div>
            </Link>
          </div>
        </section>
      )}

      {sectorAutomations.length > 0 && (
        <section className={`px-6 py-20 sm:py-24 ${clientCase ? "pt-0 sm:pt-0" : ""}`}>
          <div className="mx-auto max-w-6xl">
            <h2 className="font-heading text-2xl font-medium sm:text-3xl">
              {sector.exampleFlow ? "Automatizaciones reales en las que nos basamos" : "Automatizaciones reales"}
            </h2>
            <div className={`mt-10 grid grid-cols-1 gap-8 ${sectorAutomations.length > 1 ? "lg:grid-cols-2" : ""}`}>
              {sectorAutomations.map((automation) => (
                <article key={automation.slug} className="overflow-hidden rounded-2xl border border-black/10 bg-brand-surface">
                  <div className={`relative border-b border-black/5 bg-brand-paper ${sectorAutomations.length > 1 ? "aspect-[16/9]" : "aspect-[21/9]"}`}>
                    <Image src={automation.imagePath} alt={automation.imageAlt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain p-2" />
                  </div>
                  <div className="p-6">
                    <h3 className="font-heading text-lg font-medium leading-snug">{automation.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-brand-muted">{automation.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-y border-black/10 bg-brand-surface px-6 py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <Eyebrow>Pack recomendado</Eyebrow>
            <h2 className="mt-4 font-heading text-2xl font-medium sm:text-3xl">{plan.name}</h2>
            <p className="mt-3 text-base leading-relaxed text-brand-muted">{plan.tagline}</p>
            <p className="mt-6 text-sm text-brand-muted">desde</p>
            <p className="font-heading text-5xl font-medium tracking-tight">{formatEuros(plan.priceFrom)}</p>
            <p className="mt-2 text-sm text-brand-muted">
              + <span className="font-semibold text-brand-ink">{plan.monthly} €/mes</span> de mantenimiento el primer año · sin IVA
            </p>
            <Link
              href="/#precios"
              className="mt-6 inline-block text-sm font-semibold underline decoration-brand-coral decoration-2 underline-offset-4 hover:text-brand-indigo-deep"
            >
              Ver los tres packs
            </Link>
          </div>
          <ul className="flex flex-col gap-3 rounded-2xl bg-brand-paper p-6 text-sm sm:p-8">
            {plan.features.map((feature) => (
              <li key={feature} className="flex gap-3 leading-relaxed">
                <span className={`mt-2 h-2 w-2 flex-none rounded-full ${TONE[sector.tone]}`} aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">Preguntas frecuentes</h2>
          <div className="mt-8 divide-y divide-black/10 border-y border-black/10">
            {sector.faqs.map((faq) => (
              <details key={faq.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-lg font-medium">
                  {faq.q}
                  <span className="flex-none text-2xl leading-none text-brand-accent transition-transform group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-base leading-relaxed text-brand-muted">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand-ink px-6 py-20 text-brand-paper sm:py-24">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 text-center">
          <h2 className="text-balance font-heading text-3xl font-medium leading-tight">
            Cuéntanos cómo trabajas y te decimos qué automatizaríamos primero
          </h2>
          <CtaButtons variant="dark" />
        </div>
      </section>

      <section className="px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-xl font-medium">Otros sectores</h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {others.map((other) => (
              <li key={other.slug}>
                <Link
                  href={`/sectores/${other.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-brand-surface px-4 py-2 text-sm font-medium transition-colors hover:border-brand-indigo-deep hover:text-brand-indigo-deep"
                >
                  <span className={`h-2 w-2 rounded-full ${TONE[other.tone]}`} aria-hidden="true" />
                  {other.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
