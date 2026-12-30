import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaButtons } from "@/components/CtaButtons";
import { Eyebrow } from "@/components/Eyebrow";
import { JsonLd } from "@/components/JsonLd";
import { AUTOMATION_PRICE_FROM } from "@/data/services";
import type { Town } from "@/data/towns";
import { siteConfig } from "@/lib/site-config";
import { fmt, formatMonthly, formatPrice, localePath, toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";
import { absoluteUrl, pageMetadata } from "@/i18n/seo";

type Props = PageProps<"/[lang]/zonas/[slug]">;

// Para el halo de la cabecera (degradado, sin filter: blur).
const TONE_COLOR: Record<Town["tone"], string> = { coral: "#ff6b4a", teal: "#2dd4bf", indigo: "#6366f1" };
const TONE: Record<Town["tone"], string> = { coral: "bg-brand-coral", teal: "bg-brand-teal", indigo: "bg-brand-indigo" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: rawLang, slug } = await params;
  const lang = toLocale(rawLang);
  const t = await getContent(lang);
  const town = t.towns.find((item) => item.slug === slug);
  if (!town) return {};
  return pageMetadata({ lang, path: `/zonas/${town.slug}`, title: town.seoTitle, description: town.description, keywords: town.keywords });
}

export default async function TownPage({ params }: Props) {
  const { lang: rawLang, slug } = await params;
  const lang = toLocale(rawLang);
  const t = await getContent(lang);
  const town = t.towns.find((item) => item.slug === slug);
  if (!town) notFound();
  const u = t.ui.townPage;
  const c = t.ui.common;
  const href = (path: string) => localePath(lang, path);
  const labels = { talkToUs: c.talkToUs, requestAutomation: c.requestAutomation };
  const isHome = town.slug === "martorell";

  const url = absoluteUrl(lang, `/zonas/${town.slug}`);
  const townSectors = town.sectorSlugs
    .map((sectorSlug) => t.sectors.find((sector) => sector.slug === sectorSlug))
    .filter((sector) => sector !== undefined);
  const others = t.towns.filter((other) => other.slug !== town.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: town.seoTitle,
        description: town.description,
        url,
        provider: {
          "@type": "Organization",
          name: siteConfig.name,
          url: siteConfig.domain,
          address: { "@type": "PostalAddress", addressLocality: "Martorell", addressRegion: "Barcelona", addressCountry: "ES" },
        },
        areaServed: [
          { "@type": "City", name: town.name },
          { "@type": "AdministrativeArea", name: "Baix Llobregat" },
        ],
        offers: t.pricing.map((plan) => ({
          "@type": "Offer",
          name: plan.name,
          price: plan.priceFrom,
          priceCurrency: "EUR",
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: town.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: c.home, item: absoluteUrl(lang, "/") },
          { "@type": "ListItem", position: 2, name: u.crumb, item: absoluteUrl(lang, "/zonas/martorell") },
          { "@type": "ListItem", position: 3, name: town.name, item: url },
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
            style={{ backgroundImage: `radial-gradient(circle 24rem at calc(100% - 5rem) 5rem, ${TONE_COLOR[town.tone]}33, ${TONE_COLOR[town.tone]}00 100%)` }}
          />
        </div>
        <div className="relative mx-auto max-w-6xl">
          <nav aria-label={c.breadcrumb} className="text-sm text-brand-muted">
            <Link href={href("/")} className="hover:text-brand-ink">{c.home}</Link> / <span>{u.crumb}</span> /{" "}
            <span className="text-brand-ink">{town.name}</span>
          </nav>
          <Eyebrow className="mt-10">{town.eyebrow}</Eyebrow>
          <h1 className="mt-4 max-w-4xl text-balance font-heading text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl">{town.h1}</h1>
          <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-brand-muted">{town.intro}</p>
          <CtaButtons lang={lang} labels={labels} variant="light" align="start" className="mt-10" />
        </div>
      </header>

      <section className="px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">{fmt(u.why, { name: town.name })}</h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {town.local.map((item) => (
              <div key={item.title} className="rounded-2xl border border-black/10 bg-brand-surface p-6">
                <span className={`block h-1 w-10 rounded-full ${TONE[town.tone]}`} aria-hidden="true" />
                <h3 className="mt-4 font-heading text-lg font-medium leading-snug">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-muted">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand-mist px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">{u.services}</h2>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {t.services.map((service) => (
              <Link
                key={service.slug}
                href={href(`/servicios/${service.slug}`)}
                className="group rounded-2xl border border-black/5 bg-brand-surface p-6 transition-shadow hover:shadow-lg sm:p-8"
              >
                <h3 className="font-heading text-lg font-medium leading-snug group-hover:text-brand-indigo-deep">{service.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-muted">{service.description}</p>
              </Link>
            ))}
          </div>
          {isHome ? (
            <Link
              href={href("/servicios/diseno-web-martorell")}
              className="mt-8 inline-block text-sm font-semibold underline decoration-brand-coral decoration-2 underline-offset-4 hover:text-brand-indigo-deep"
            >
              {u.webOnly}
            </Link>
          ) : null}

          <h3 className="mt-16 font-heading text-xl font-medium">{u.sectors}</h3>
          <ul className="mt-6 flex flex-wrap gap-3">
            {townSectors.map((sector) => (
              <li key={sector.slug}>
                <Link
                  href={href(`/sectores/${sector.slug}`)}
                  className="inline-flex rounded-full border border-black/15 bg-brand-surface px-4 py-2 text-sm font-medium transition-colors hover:border-brand-indigo-deep hover:text-brand-indigo-deep"
                >
                  {sector.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">{u.cases}</h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-brand-muted">
            {isHome ? u.casesNoteHome : fmt(u.casesNote, { name: town.name })}
          </p>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {t.cases.map((item) => (
              <Link
                key={item.slug}
                href={href(`/casos/${item.slug}`)}
                className="group overflow-hidden rounded-2xl border border-black/10 bg-brand-surface transition-shadow hover:shadow-lg"
              >
                <div className="relative aspect-[16/10]">
                  <Image src={item.images[0].src} alt={item.images[0].alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover object-top" />
                </div>
                <div className="p-6">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-muted">{item.sector}</p>
                  <h3 className="mt-2 font-heading text-lg font-medium">{item.client}</h3>
                  <span className="mt-3 inline-block text-sm font-semibold underline decoration-brand-coral decoration-2 underline-offset-4 group-hover:text-brand-indigo-deep">
                    {c.seeFullCase}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-black/10 bg-brand-surface px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">{u.prices}</h2>
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.pricing.map((plan) => (
              <div key={plan.id} className="rounded-2xl bg-brand-paper p-6">
                <p className="font-heading text-lg font-medium">{plan.name}</p>
                <p className="mt-4 text-sm text-brand-muted">{c.from}</p>
                <p className="font-heading text-3xl font-medium tracking-tight">{formatPrice(plan.priceFrom, lang)}</p>
                <p className="mt-1 text-sm text-brand-muted">
                  + {formatMonthly(plan.monthly, lang)} {c.maintenance}
                </p>
              </div>
            ))}
            <div className="rounded-2xl bg-brand-paper p-6">
              <p className="font-heading text-lg font-medium">{u.automationName}</p>
              <p className="mt-4 text-sm text-brand-muted">{c.from}</p>
              <p className="font-heading text-3xl font-medium tracking-tight">{formatPrice(AUTOMATION_PRICE_FROM, lang)}</p>
            </div>
          </div>
          <p className="mt-6 text-sm text-brand-muted">{u.pricesNote}</p>
          <Link
            href={href("/#precios")}
            className="mt-2 inline-block text-sm font-semibold underline decoration-brand-coral decoration-2 underline-offset-4 hover:text-brand-indigo-deep"
          >
            {t.ui.sectorPage.seePacks}
          </Link>
        </div>
      </section>

      <section className="px-6 py-20 sm:py-24">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 rounded-2xl bg-brand-ink p-8 text-brand-paper sm:p-12 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-paper/60">{u.calcEyebrow}</p>
            <h2 className="mt-3 font-heading text-2xl font-medium leading-snug">{u.calcTitle}</h2>
            <p className="mt-3 text-base leading-relaxed text-brand-paper/75">{u.calcText}</p>
          </div>
          <Link
            href={href("/calculadora")}
            className="inline-flex flex-none items-center rounded-full bg-brand-accent px-6 py-3 text-sm font-semibold text-brand-ink transition-transform hover:-translate-y-0.5"
          >
            {u.calcButton}
          </Link>
        </div>
      </section>

      <section className="px-6 pb-20 sm:pb-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">{c.faqTitle}</h2>
          <div className="mt-8 divide-y divide-black/10 border-y border-black/10">
            {town.faqs.map((faq) => (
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
          <h2 className="text-balance font-heading text-3xl font-medium leading-tight">{u.closing}</h2>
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
                  href={href(`/zonas/${other.slug}`)}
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
