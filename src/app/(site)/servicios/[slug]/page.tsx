import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaButtons } from "@/components/CtaButtons";
import { Eyebrow } from "@/components/Eyebrow";
import { JsonLd } from "@/components/JsonLd";
import { PROCESS_STEPS } from "@/components/Process";
import { automations } from "@/data/automations";
import { getClientCase } from "@/data/cases";
import { MAIN_GUIDE } from "@/data/guides";
import { formatEuros, pricingPlans } from "@/data/pricing";
import { sectors } from "@/data/sectors";
import { AUTOMATION_PRICE_FROM, getServicePage, servicePages, type ServicePage } from "@/data/services";
import { siteConfig } from "@/lib/site-config";

export const dynamicParams = false;

export function generateStaticParams() {
  return servicePages.map((service) => ({ slug: service.slug }));
}

// Halo de la cabecera con degradado (sin filter: blur, que en iPhone pinta recuadros blancos).
const TONE_COLOR: Record<ServicePage["tone"], string> = { coral: "#ff6b4a", teal: "#2dd4bf", indigo: "#6366f1" };
const TONE: Record<ServicePage["tone"], string> = { coral: "bg-brand-coral", teal: "bg-brand-teal", indigo: "bg-brand-indigo" };
// Tonos oscuros de la marca para que los números pequeños se lean bien (contraste AA).
const STEP_COLORS = ["text-[#c2391b]", "text-brand-teal-deep", "text-brand-indigo-deep", "text-[#7a6a4f]"];

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = getServicePage(slug);
  if (!service) return {};
  const url = `${siteConfig.domain}/servicios/${service.slug}`;
  return {
    title: service.seoTitle,
    description: service.description,
    keywords: service.keywords,
    alternates: { canonical: url },
    openGraph: { title: service.seoTitle, description: service.description, url, siteName: siteConfig.name, locale: siteConfig.locale, type: "website" },
    twitter: { card: "summary_large_image", title: service.seoTitle, description: service.description },
    robots: { index: true, follow: true },
  };
}

export default async function ServicePageView({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = getServicePage(slug);
  if (!service) notFound();

  const url = `${siteConfig.domain}/servicios/${service.slug}`;
  const plan = service.price.kind === "plan" ? pricingPlans.find((item) => item.id === (service.price as { planId: string }).planId)! : null;
  const cases = service.caseSlugs.map((caseSlug) => getClientCase(caseSlug)).filter((item) => item !== undefined);
  const serviceAutomations = service.automationSlugs
    .map((automationSlug) => automations.find((automation) => automation.slug === automationSlug))
    .filter((automation) => automation !== undefined);
  const others = servicePages.filter((other) => other.slug !== service.slug);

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
            ? `${plan.name}, desde ${formatEuros(plan.priceFrom)} + ${plan.monthly} €/mes (sin IVA)`
            : `Automatización a medida desde ${formatEuros(AUTOMATION_PRICE_FROM)} (sin IVA)`,
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: service.faqs.map((faq) => ({ "@type": "Question", name: faq.q, acceptedAnswer: { "@type": "Answer", text: faq.a } })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: siteConfig.domain },
          { "@type": "ListItem", position: 2, name: "Servicios", item: `${siteConfig.domain}/#servicios` },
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
          <nav aria-label="Ruta de navegación" className="text-sm text-brand-muted">
            <Link href="/" className="hover:text-brand-ink">Inicio</Link> /{" "}
            <Link href="/#servicios" className="hover:text-brand-ink">Servicios</Link> /{" "}
            <span className="text-brand-ink">{service.name}</span>
          </nav>
          <Eyebrow className="mt-10">{service.eyebrow}</Eyebrow>
          <h1 className="mt-4 max-w-4xl text-balance font-heading text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl">{service.h1}</h1>
          <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-brand-muted">{service.intro}</p>
          <CtaButtons variant="light" align="start" className="mt-10" />
          <p className="mt-5 text-sm text-brand-muted">
            {plan ? (
              <>
                Desde <span className="font-semibold text-brand-ink">{formatEuros(plan.priceFrom)}</span> + {plan.monthly} €/mes · sin IVA
              </>
            ) : (
              <>
                Desde <span className="font-semibold text-brand-ink">{formatEuros(AUTOMATION_PRICE_FROM)}</span> por automatización · sin IVA
              </>
            )}
          </p>
        </div>
      </header>

      <section className="px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">Qué incluye</h2>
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
            <h3 className="font-heading text-lg font-medium">Tiene más sentido si…</h3>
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
            <h2 className="font-heading text-2xl font-medium sm:text-3xl">{cases.length ? "Proyectos reales" : "Automatizaciones reales"}</h2>
            {cases.length > 0 && (
              <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
                {cases.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/casos/${item.slug}`}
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
                        Ver el caso completo
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            {serviceAutomations.length > 0 && (
              <>
                {cases.length > 0 && <h3 className="mt-14 font-heading text-xl font-medium">Automatizaciones en las que nos basamos</h3>}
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
                  href="/automatizaciones"
                  className="mt-8 inline-block text-sm font-semibold underline decoration-brand-coral decoration-2 underline-offset-4 hover:text-brand-indigo-deep"
                >
                  Ver todas las automatizaciones
                </Link>
              </>
            )}
          </div>
        </section>
      )}

      <section className="px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">Cómo trabajamos</h2>
          <ol className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step, index) => (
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
                <Eyebrow>Precio</Eyebrow>
                <h2 className="mt-4 font-heading text-2xl font-medium sm:text-3xl">{plan.name}</h2>
                <p className="mt-3 text-base leading-relaxed text-brand-muted">{plan.tagline}</p>
                <p className="mt-6 text-sm text-brand-muted">desde</p>
                <p className="font-heading text-5xl font-medium tracking-tight">{formatEuros(plan.priceFrom)}</p>
                <p className="mt-2 text-sm text-brand-muted">
                  + <span className="font-semibold text-brand-ink">{plan.monthly} €/mes</span> de mantenimiento el primer año · sin IVA · {plan.delivery.toLowerCase()}
                </p>
                <Link href="/#precios" className="mt-6 inline-block text-sm font-semibold underline decoration-brand-coral decoration-2 underline-offset-4 hover:text-brand-indigo-deep">
                  Comparar los tres packs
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
                <Eyebrow>Precio</Eyebrow>
                <h2 className="mt-4 font-heading text-2xl font-medium sm:text-3xl">Una automatización a medida</h2>
                <p className="mt-3 text-base leading-relaxed text-brand-muted">
                  Para una tarea concreta, conectada a las herramientas que ya usas. Si necesitas varias, o una web y un CRM, mira el Pack completo con IA.
                </p>
                <p className="mt-6 text-sm text-brand-muted">desde</p>
                <p className="font-heading text-5xl font-medium tracking-tight">{formatEuros(AUTOMATION_PRICE_FROM)}</p>
                <p className="mt-2 text-sm text-brand-muted">sin IVA · el precio final depende de las herramientas que haya que conectar</p>
                <Link href="/#precios" className="mt-6 inline-block text-sm font-semibold underline decoration-brand-coral decoration-2 underline-offset-4 hover:text-brand-indigo-deep">
                  Ver los packs completos
                </Link>
              </div>
              <div className="rounded-2xl bg-brand-ink p-6 text-brand-paper sm:p-8">
                <p className="font-heading text-xs font-semibold uppercase tracking-[0.25em] text-brand-accent">Guía gratuita</p>
                <h3 className="mt-3 font-heading text-xl font-medium">¿No sabes por cuál empezar?</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-paper/80">
                  Descarga «{MAIN_GUIDE.title}»: ejemplos reales, tiempo que ahorras y precio orientativo de cada tarea.
                </p>
                <Link
                  href={MAIN_GUIDE.landing}
                  className="mt-6 inline-flex rounded-full bg-brand-accent px-6 py-3 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-accent-dark"
                >
                  Descargar la guía gratis
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-heading text-2xl font-medium sm:text-3xl">Preguntas frecuentes</h2>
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
          <h2 className="text-balance font-heading text-3xl font-medium leading-tight">Cuéntanos qué necesitas y te damos el precio cerrado</h2>
          <CtaButtons variant="dark" />
          <Link href="/que-necesito" className="text-sm font-medium text-brand-paper/80 underline decoration-brand-accent decoration-2 underline-offset-4 hover:text-brand-paper">
            ¿No lo tienes claro? Haz el test en 1 minuto
          </Link>
        </div>
      </section>

      <section className="px-6 py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 md:grid-cols-2">
          <div>
            <h2 className="font-heading text-xl font-medium">Otros servicios</h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {others.map((other) => (
                <li key={other.slug}>
                  <Link
                    href={`/servicios/${other.slug}`}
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
            <h2 className="font-heading text-xl font-medium">Por sector</h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {sectors.map((sector) => (
                <li key={sector.slug}>
                  <Link
                    href={`/sectores/${sector.slug}`}
                    className="inline-flex rounded-full border border-black/15 bg-brand-surface px-4 py-2 text-sm font-medium transition-colors hover:border-brand-indigo-deep hover:text-brand-indigo-deep"
                  >
                    {sector.name}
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
