import type { Metadata } from "next";
import { Eyebrow } from "@/components/Eyebrow";
import { JsonLd } from "@/components/JsonLd";
import { Calculator } from "@/components/site/Calculator";
import { siteConfig } from "@/lib/site-config";
import { toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";
import { absoluteUrl, pageMetadata } from "@/i18n/seo";

type Props = PageProps<"/[lang]/calculadora">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const { ui } = await getContent(lang);
  return pageMetadata({ lang, path: "/calculadora", title: ui.calculator.seoTitle, description: ui.calculator.seoDescription });
}

export default async function CalculadoraPage({ params }: Props) {
  const lang = toLocale((await params).lang);
  const t = await getContent(lang);
  const u = t.ui.calculator;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: u.seoTitle,
    description: u.seoDescription,
    url: absoluteUrl(lang, "/calculadora"),
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" },
    provider: { "@type": "Organization", name: siteConfig.name, url: siteConfig.domain },
  };
  return (
    <section className="bg-brand-mist px-6 pb-24 pt-32 sm:pb-32 sm:pt-40">
      <JsonLd data={jsonLd} />
      <div className="mx-auto max-w-6xl">
        <div className="max-w-3xl">
          <Eyebrow>{u.eyebrow}</Eyebrow>
          <h1 className="mt-4 text-balance font-heading text-4xl font-medium leading-tight sm:text-5xl">{u.title}</h1>
          <p className="mt-5 max-w-2xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">{u.intro}</p>
        </div>
        <div className="mt-12">
          <Calculator
            lang={lang}
            t={u}
            common={t.ui.common}
            plans={t.pricing.map((plan) => ({ id: plan.id, name: plan.name }))}
            automationName={t.ui.townPage.automationName}
          />
        </div>
      </div>
    </section>
  );
}
