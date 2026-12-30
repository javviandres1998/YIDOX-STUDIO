import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaButtons } from "@/components/CtaButtons";
import { Eyebrow } from "@/components/Eyebrow";
import { JsonLd } from "@/components/JsonLd";
import { MAIN_GUIDE } from "@/data/guides";
import { AUTOMATION_PRICE_FROM, type ServicePage } from "@/data/services";
import { siteConfig } from "@/lib/site-config";
import { fmt, formatMonthly, formatPrice, localePath, toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";
import { Rich } from "@/i18n/Rich";
import { absoluteUrl, pageMetadata } from "@/i18n/seo";

type Props = PageProps<"/[lang]/servicios/[slug]">;

// Halo de la cabecera con degradado (sin filter: blur, que en iPhone pinta recuadros blancos).
const TONE_COLOR: Record<ServicePage["tone"], string> = { coral: "#ff6b4a", teal: "#2dd4bf", indigo: "#6366f1" };
const TONE: Record<ServicePage["tone"], string> = { coral: "bg-brand-coral", teal: "bg-brand-teal", indigo: "bg-brand-indigo" };
// Tonos oscuros de la marca para que los números pequeños se lean bien (contraste AA).
const STEP_COLORS = ["text-[#c2391b]", "text-brand-teal-deep", "text-brand-indigo-deep", "text-[#7a6a4f]"];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: rawLang, slug } = await params;
  const lang = toLocale(rawLang);
  const t = await getContent(lang);
  const service = t.services.find((item) => item.slug === slug);
  if (!service) return {};
  return pageMetadata({
    lang,
    path: `/servicios/${service.slug}`,
    title: service.seoTitle,
    description: service.description,
    keywords: service.keywords,
  });
}

export default async function ServicePageView({ params }: Props) {
  const { lang: rawLang, slug } = await params;
  const lang = toLocale(rawLang);
  const t = await getContent(lang);
  const service = t.services.find((item) => item.slug === slug);
  if (!service) notFound();
  const u = t.ui.servicePage;
  const c = t.ui.common;
  const href = (path: string) => localePath(lang, path);
  const labels = { talkToUs: c.talkToUs, requestAutomation: c.requestAutomation };

  const url = absoluteUrl(lang, `/servicios/${service.slug}`);
  const plan = service.price.kind === "plan" ? t.pricing.find((item) => item.id === (service.price as { planId: string }).planId)! : null;
  const cases = service.caseSlugs.map((caseSlug) => t.cases.find((item) => item.slug === caseSlug)).filter((item) => item !== undefined);
  const serviceAutomations = service.automationSlugs
    .map((automationSlug) => t.automations.find((automation) => automation.slug === automationSlug))
    .filter((automation) => automation !== undefined);
  const others = t.services.filter((other) => other.slug !== service.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: service.seoTitle,
        description: service.description,
        url,
        serviceType: service.name,
        provider: { "@type": "Organization", name: siteConfig.name, url: siteConfig.domain },
        areaServed: [
          { "@type": "City", name: "Martorell" },
          { "@type": "AdministrativeArea", name: "Baix Llobregat" },
          { "@type": "City", name: "Barcelona" },
        ],
        offers: {
          "@type": "Offer",
          price: plan ? plan.priceFrom : AUTOMATION_PRICE_FROM,
          priceCurrency: "EUR",
          description: plan
            ? fmt(u.offerPlan, { name: plan.name, price: formatPrice(plan.priceFrom, lang), monthly: formatMonthly(plan.monthly, lang) })
            : fmt(u.offerAutomation, { price: formatPrice(AUTOMATION_PRICE_FROM, lang) }),
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: service.faqs.map((faq) => ({ "@type": "Question", name: faq.q, acceptedAnswer: { "@type": "Answer", text: faq.a } })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: c.home, item: absoluteUrl(lang, "/") },
          { "@type": "ListItem", position: 2, name: c.servicesCrumb, item: `${absoluteUrl(lang, "/")}/#servicios` },
          { "@type": "ListItem", position: 3, name: service.name, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <header className="relative overflow-hidden bg-brand-surface px-6 pb-20 pt-36 sm:pt-40">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{ backgroundImage: `radial-gradient(circle 24rem at calc(100% - 5rem) 5rem, ${TONE_COLOR[service.tone]}33, ${TONE_COLOR[service.tone]}00 100%)` }}
        />
        <div className="relative mx-auto max-w-6xl">
          <nav aria-label={c.breadcrumb} className="text-sm text-brand-muted">
            <Link href={href("/")} className="hover:text-brand-ink">{c.home}</Link> /{" "}
            <Link href={href("/#servicios")} className="hover:text-brand-ink">{c.servicesCrumb}</Link> /{" "}
            <span className="text-brand-ink">{service.name}</span>
          </nav>
          <Eyebrow className="mt-10">{service.eyebrow}</Eyebrow>
          <h1 className="mt-4 max-w-4xl text-balance font-heading text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl">{service.h1}</h1>
          <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-brand-muted">{service.intro}</p>
          <CtaButtons lang={lang} labels={labels} variant="light" align="start" className="mt-10" />
          <p className="mt-5 text-sm text-brand-muted">
            <Rich
              text={plan ? u.fromPlan : u.fromAutomation}
              values={{
                price: <span className="font-semibold text-brand-ink">{formatPrice(plan ? plan.priceFrom : AUTOMATION_PRICE_FROM, lang)}</span>,
                monthly: plan ? formatMonthly(plan.monthly, lang) : "",
              }}
            />
          </p>
        </div>
      </header>

      <section className="px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">{u.includes}</h2>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {service.includes.map((item) => (
              <div key={item.title} className="rounded-2xl border border-black/10 bg-brand-surface p-6">
                <span className={`block h-1 w-10 rounded-full ${TONE[service.tone]}`} aria-hidden="true" />
                <h3 className="mt-4 font-heading text-lg font-medium leading-snug">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-muted">{item.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 rounded-2xl bg-brand-mist p-6 sm:p-8">
            <h3 className="font-heading text-lg font-medium">{u.forWho}</h3>
            <ul className="mt-4 grid grid-cols-1 gap-3 text-sm md:grid-cols-3">
              {service.forWho.map((item) => (
                <li key={item} className="flex gap-3 leading-relaxed">
                  <span className="mt-0.5 font-semibold text-brand-accent" aria-hidden="true">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {(cases.length > 0 || serviceAutomations.length > 0) && (
        <section className="bg-brand-mist/60 px-6 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-heading text-2xl font-medium sm:text-3xl">{cases.length ? u.realProjects : u.realAutomations}</h2>
            {cases.length > 0 && (
              <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
                {cases.map((item) => (
                  <Link
                    key={item.slug}
                    href={href(`/casos/${item.slug}`)}
                    className="group overflow-hidden rounded-2xl border border-black/10 bg-brand-surface transition-shadow hover:shadow-lg"
                  >
                    <div className="relative aspect-[16/9] border-b border-black/5">
                      <Image src={item.images[0].src} alt={item.images[0].alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-top" />
                    </div>
                    <div className="p-6">
                      <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-muted">
                        {item.sector} · {item.location}
                      </p>
                      <h3 className="mt-2 font-heading text-xl font-medium">{item.client}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-brand-muted">{item.summary}</p>
                      <span className="mt-4 inline-block text-sm font-semibold underline decoration-brand-coral decoration-2 underline-offset-4 group-hover:text-brand-indigo-deep">
                        {c.seeFullCase}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            {serviceAutomations.length > 0 && (
              <>
                {cases.length > 0 && <h3 className="mt-14 font-heading text-xl font-medium">{u.basedOn}</h3>}
                <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {serviceAutomations.map((automation) => (
                    <article key={automation.slug} className="overflow-hidden rounded-2xl border border-black/10 bg-brand-surface">
                      <div className="relative aspect-[16/9] border-b border-black/5 bg-brand-paper">
                        <Image src={automation.imagePath} alt={automation.imageAlt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain p-2" />
                      </div>
                      <div className="p-6">
                        {cases.length > 0 ? (
                          <h4 className="font-heading text-lg font-medium leading-snug">{automation.title}</h4>
                        ) : (
                          <h3 className="font-heading text-lg font-medium leading-snug">{automation.title}</h3>
                        )}
                        <p className="mt-2 text-sm leading-relaxed text-brand-muted">{automation.description}</p>
                      </div>
                    </article>
                  ))}
                </div>
                <Link
                  href={href("/automatizaciones")}
                  className="mt-8 inline-block text-sm font-semibold underline decoration-brand-coral decoration-2 underline-offset-4 hover:text-brand-indigo-deep"
                >
                  {u.allAutomations}
                </Link>
              </>
            )}
          </div>
        </section>
      )}

      <section className="px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">{u.howWeWork}</h2>
          <ol className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.process.map((step, index) => (
              <li key={step.title} className="rounded-2xl border border-black/10 bg-brand-surface p-6">
                <span className={`font-heading text-sm font-semibold ${STEP_COLORS[index]}`}>0{index + 1}</span>
                <h3 className="mt-2 font-heading text-lg font-medium">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-muted">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-black/10 bg-brand-surface px-6 py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-2">
          {plan ? (
            <>
              <div>
                <Eyebrow>{u.price}</Eyebrow>
                <h2 className="mt-4 font-heading text-2xl font-medium sm:text-3xl">{plan.name}</h2>
                <p className="mt-3 text-base leading-relaxed text-brand-muted">{plan.tagline}</p>
                <p className="mt-6 text-sm text-brand-muted">{c.from}</p>
                <p className="font-heading text-5xl font-medium tracking-tight">{formatPrice(plan.priceFrom, lang)}</p>
                <p className="mt-2 text-sm text-brand-muted">
                  + <span className="font-semibold text-brand-ink">{formatMonthly(plan.monthly, lang)}</span> {c.maintenance} · {c.noVat} · {plan.delivery.toLowerCase()}
                </p>
                <Link href={href("/#precios")} className="mt-6 inline-block text-sm font-semibold underline decoration-brand-coral decoration-2 underline-offset-4 hover:text-brand-indigo-deep">
                  {u.comparePacks}
                </Link>
              </div>
              <ul className="flex flex-col gap-3 rounded-2xl bg-brand-paper p-6 text-sm sm:p-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-3 leading-relaxed">
                    <span className={`mt-2 h-2 w-2 flex-none rounded-full ${TONE[service.tone]}`} aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <div>
                <Eyebrow>{u.price}</Eyebrow>
                <h2 className="mt-4 font-heading text-2xl font-medium sm:text-3xl">{u.automationTitle}</h2>
                <p className="mt-3 text-base leading-relaxed text-brand-muted">{u.automationText}</p>
                <p className="mt-6 text-sm text-brand-muted">{c.from}</p>
                <p className="font-heading text-5xl font-medium tracking-tight">{formatPrice(AUTOMATION_PRICE_FROM, lang)}</p>
                <p className="mt-2 text-sm text-brand-muted">{u.automationNote}</p>
                <Link href={href("/#precios")} className="mt-6 inline-block text-sm font-semibold underline decoration-brand-coral decoration-2 underline-offset-4 hover:text-brand-indigo-deep">
                  {u.seeFullPacks}
                </Link>
              </div>
              <div className="rounded-2xl bg-brand-ink p-6 text-brand-paper sm:p-8">
                <p className="font-heading text-xs font-semibold uppercase tracking-[0.25em] text-brand-accent">{u.guideEyebrow}</p>
                <h3 className="mt-3 font-heading text-xl font-medium">{u.guideTitle}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-paper/80">{fmt(u.guideText, { title: t.ui.guide.title })}</p>
                <Link
                  href={href(MAIN_GUIDE.landing)}
                  className="mt-6 inline-flex rounded-full bg-brand-accent px-6 py-3 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-accent-dark"
                >
                  {u.guideButton}
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">{c.faqTitle}</h2>
          <div className="mt-8 divide-y divide-black/10 border-y border-black/10">
            {service.faqs.map((faq) => (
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
          <Link href={href("/que-necesito")} className="text-sm font-medium text-brand-paper/80 underline decoration-brand-accent decoration-2 underline-offset-4 hover:text-brand-paper">
            {c.quizLink}
          </Link>
        </div>
      </section>

      <section className="px-6 py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 md:grid-cols-3">
          <div>
            <h2 className="font-heading text-xl font-medium">{u.otherServices}</h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {others.map((other) => (
                <li key={other.slug}>
                  <Link
                    href={href(`/servicios/${other.slug}`)}
                    className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-brand-surface px-4 py-2 text-sm font-medium transition-colors hover:border-brand-indigo-deep hover:text-brand-indigo-deep"
                  >
                    <span className={`h-2 w-2 rounded-full ${TONE[other.tone]}`} aria-hidden="true" />
                    {other.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-heading text-xl font-medium">{u.bySector}</h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {t.sectors.map((sector) => (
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
          <div>
            <h2 className="font-heading text-xl font-medium">{u.byTown}</h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {t.towns.map((town) => (
                <li key={town.slug}>
                  <Link
                    href={href(`/zonas/${town.slug}`)}
                    className="inline-flex rounded-full border border-black/15 bg-brand-surface px-4 py-2 text-sm font-medium transition-colors hover:border-brand-indigo-deep hover:text-brand-indigo-deep"
                  >
                    {town.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
