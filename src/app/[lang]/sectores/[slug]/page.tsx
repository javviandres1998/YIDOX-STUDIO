import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaButtons } from "@/components/CtaButtons";
import { Eyebrow } from "@/components/Eyebrow";
import { JsonLd } from "@/components/JsonLd";
import type { Sector } from "@/data/sectors";
import { siteConfig } from "@/lib/site-config";
import { fmt, formatMonthly, formatPrice, localePath, toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";
import { absoluteUrl, pageMetadata } from "@/i18n/seo";

type Props = PageProps<"/[lang]/sectores/[slug]">;

// Para el halo de la cabecera (degradado, sin filter: blur).
const TONE_COLOR: Record<Sector["tone"], string> = { coral: "#ff6b4a", teal: "#2dd4bf", indigo: "#6366f1", sand: "#b8a88a" };

const TONE: Record<Sector["tone"], string> = {
  coral: "bg-brand-coral",
  teal: "bg-brand-teal",
  indigo: "bg-brand-indigo",
  sand: "bg-brand-sand",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: rawLang, slug } = await params;
  const lang = toLocale(rawLang);
  const t = await getContent(lang);
  const sector = t.sectors.find((item) => item.slug === slug);
  if (!sector) return {};
  return pageMetadata({ lang, path: `/sectores/${sector.slug}`, title: sector.seoTitle, description: sector.description, keywords: sector.keywords });
}

export default async function SectorPage({ params }: Props) {
  const { lang: rawLang, slug } = await params;
  const lang = toLocale(rawLang);
  const t = await getContent(lang);
  const sector = t.sectors.find((item) => item.slug === slug);
  if (!sector) notFound();
  const u = t.ui.sectorPage;
  const c = t.ui.common;
  const href = (path: string) => localePath(lang, path);
  const labels = { talkToUs: c.talkToUs, requestAutomation: c.requestAutomation };

  const url = absoluteUrl(lang, `/sectores/${sector.slug}`);
  const sectorAutomations = sector.automationSlugs
    .map((automationSlug) => t.automations.find((automation) => automation.slug === automationSlug))
    .filter((automation) => automation !== undefined);
  const clientCase = sector.caseSlug ? t.cases.find((item) => item.slug === sector.caseSlug) : undefined;
  const plan = t.pricing.find((item) => item.id === sector.recommendedPlan)!;
  const others = t.sectors.filter((other) => other.slug !== sector.slug);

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
          description: fmt(t.ui.servicePage.offerPlan, { name: plan.name, price: formatPrice(plan.priceFrom, lang), monthly: formatMonthly(plan.monthly, lang) }),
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
          { "@type": "ListItem", position: 1, name: c.home, item: absoluteUrl(lang, "/") },
          { "@type": "ListItem", position: 2, name: c.sectorsCrumb, item: `${absoluteUrl(lang, "/")}/#sectores` },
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
          <nav aria-label={c.breadcrumb} className="text-sm text-brand-muted">
            <Link href={href("/")} className="hover:text-brand-ink">{c.home}</Link> /{" "}
            <Link href={href("/#sectores")} className="hover:text-brand-ink">{c.sectorsCrumb}</Link> /{" "}
            <span className="text-brand-ink">{sector.name}</span>
          </nav>
          <Eyebrow className="mt-10">{fmt(u.eyebrow, { name: sector.name })}</Eyebrow>
          <h1 className="mt-4 max-w-4xl text-balance font-heading text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl">
            {sector.h1}
          </h1>
          <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-brand-muted">{sector.intro}</p>
          <CtaButtons lang={lang} labels={labels} variant="light" align="start" className="mt-10" />
        </div>
      </header>

      <section className="px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">{u.pains}</h2>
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
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">{u.solutions}</h2>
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
              href={href(`/casos/${clientCase.slug}`)}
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
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-muted">{c.realCase} · {clientCase.location}</p>
                <h2 className="mt-3 font-heading text-2xl font-medium sm:text-3xl">{clientCase.client}</h2>
                <p className="mt-4 text-base leading-relaxed text-brand-muted">{clientCase.summary}</p>
                <span className="mt-6 text-sm font-semibold underline decoration-brand-coral decoration-2 underline-offset-4 group-hover:text-brand-indigo-deep">
                  {c.seeFullCase}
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
              {sector.exampleFlow ? u.automationsBased : u.automations}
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
            <Eyebrow>{u.recommended}</Eyebrow>
            <h2 className="mt-4 font-heading text-2xl font-medium sm:text-3xl">{plan.name}</h2>
            <p className="mt-3 text-base leading-relaxed text-brand-muted">{plan.tagline}</p>
            <p className="mt-6 text-sm text-brand-muted">{c.from}</p>
            <p className="font-heading text-5xl font-medium tracking-tight">{formatPrice(plan.priceFrom, lang)}</p>
            <p className="mt-2 text-sm text-brand-muted">
              + <span className="font-semibold text-brand-ink">{formatMonthly(plan.monthly, lang)}</span> {c.maintenance} · {c.noVat}
            </p>
            <Link
              href={href("/#precios")}
              className="mt-6 inline-block text-sm font-semibold underline decoration-brand-coral decoration-2 underline-offset-4 hover:text-brand-indigo-deep"
            >
              {u.seePacks}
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
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">{c.faqTitle}</h2>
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
            {u.closing}
          </h2>
          <CtaButtons lang={lang} labels={labels} variant="dark" />
        </div>
      </section>

      <section className="px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-xl font-medium">{u.others}</h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {others.map((other) => (
              <li key={other.slug}>
                <Link
                  href={href(`/sectores/${other.slug}`)}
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
