import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/CtaBand";
import { Eyebrow } from "@/components/Eyebrow";
import { JsonLd } from "@/components/JsonLd";
import { TONE_BAR } from "@/components/ClientCases";
import { siteConfig } from "@/lib/site-config";
import { localePath, toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";
import { absoluteUrl, pageMetadata } from "@/i18n/seo";

type Props = PageProps<"/[lang]/casos/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: rawLang, slug } = await params;
  const lang = toLocale(rawLang);
  const t = await getContent(lang);
  const item = t.cases.find((entry) => entry.slug === slug);
  if (!item) return {};
  const image = `${siteConfig.domain}${item.images[0].src}`;
  const base = pageMetadata({ lang, path: `/casos/${item.slug}`, title: item.seoTitle, description: item.summary, type: "article" });
  return {
    ...base,
    openGraph: { ...base.openGraph, images: [{ url: image, width: 1600, height: 1000, alt: item.images[0].alt }] },
    twitter: { card: "summary_large_image", title: item.seoTitle, description: item.summary, images: [image] },
  };
}

export default async function CasePage({ params }: Props) {
  const { lang: rawLang, slug } = await params;
  const lang = toLocale(rawLang);
  const t = await getContent(lang);
  const item = t.cases.find((entry) => entry.slug === slug);
  if (!item) notFound();
  const u = t.ui.casePage;
  const c = t.ui.common;
  const href = (path: string) => localePath(lang, path);

  const url = absoluteUrl(lang, `/casos/${item.slug}`);
  const others = t.cases.filter((other) => other.slug !== item.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: item.seoTitle,
        description: item.summary,
        url,
        image: item.images.map((image) => `${siteConfig.domain}${image.src}`),
        inLanguage: lang,
        author: { "@type": "Organization", name: siteConfig.name, url: siteConfig.domain },
        publisher: { "@type": "Organization", name: siteConfig.name, url: siteConfig.domain },
        about: { "@type": "Organization", name: item.client, url: item.url },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: c.home, item: absoluteUrl(lang, "/") },
          { "@type": "ListItem", position: 2, name: c.clientsCrumb, item: `${absoluteUrl(lang, "/")}/#clientes` },
          { "@type": "ListItem", position: 3, name: item.client, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <article>
        <header className="px-6 pb-16 pt-36 sm:pt-40">
          <div className="mx-auto max-w-6xl">
            <nav aria-label={c.breadcrumb} className="text-sm text-brand-muted">
              <Link href={href("/")} className="hover:text-brand-ink">
                {c.home}
              </Link>{" "}
              /{" "}
              <Link href={href("/#clientes")} className="hover:text-brand-ink">
                {c.clientsCrumb}
              </Link>{" "}
              / <span className="text-brand-ink">{item.client}</span>
            </nav>

            <Eyebrow className="mt-10">
              {c.realCase} · {item.sector}
            </Eyebrow>
            <h1 className="mt-4 max-w-4xl text-balance font-heading text-4xl font-medium leading-tight sm:text-5xl">
              {item.client}
            </h1>
            <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-brand-muted">
              {item.summary}
            </p>

            <dl className="mt-10 grid max-w-3xl grid-cols-1 gap-6 border-t border-black/10 pt-8 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium uppercase tracking-[0.2em] text-brand-muted">{u.location}</dt>
                <dd className="mt-2 font-medium">{item.location}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-[0.2em] text-brand-muted">{u.whatWeDid}</dt>
                <dd className="mt-2 font-medium">{item.services.join(" · ")}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-[0.2em] text-brand-muted">{u.web}</dt>
                <dd className="mt-2">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium underline decoration-brand-coral decoration-2 underline-offset-4 hover:text-brand-indigo-deep"
                  >
                    {item.url.replace("https://", "")}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </header>

        <div className="px-6">
          <figure className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-black/10 bg-brand-surface">
            <span className={`block h-1.5 w-full ${TONE_BAR[item.tone]}`} aria-hidden="true" />
            <Image
              src={item.images[0].src}
              alt={item.images[0].alt}
              width={1600}
              height={1000}
              priority
              sizes="(min-width: 1152px) 1152px, 100vw"
              className="h-auto w-full"
            />
            <figcaption className="border-t border-black/5 px-6 py-4 text-sm text-brand-muted">
              {item.images[0].caption}
            </figcaption>
          </figure>
        </div>

        <section className="px-6 py-20 sm:py-24">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-[1fr_2fr]">
            <div>
              <h2 className="font-heading text-2xl font-medium sm:text-3xl">{u.challenge}</h2>
            </div>
            <p className="text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">{item.challenge}</p>
          </div>
        </section>

        <section className="bg-brand-mist px-6 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-heading text-2xl font-medium sm:text-3xl">{u.solution}</h2>
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2">
              {item.solution.map((block) => (
                <div key={block.title} className="rounded-2xl border border-black/5 bg-brand-surface p-6 sm:p-8">
                  <h3 className="font-heading text-lg font-medium leading-snug">{block.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-brand-muted">{block.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-heading text-2xl font-medium sm:text-3xl">{u.gallery}</h2>
            <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
              {item.images.slice(1).map((image) => (
                <figure key={image.src} className="overflow-hidden rounded-2xl border border-black/10 bg-brand-surface">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={1600}
                    height={1000}
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="h-auto w-full"
                  />
                  <figcaption className="border-t border-black/5 px-6 py-4 text-sm text-brand-muted">
                    {image.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
            {item.imagesNote && <p className="mt-6 text-xs text-brand-muted">{item.imagesNote}</p>}

            <div className="mt-20 grid grid-cols-1 gap-12 border-t border-black/10 pt-16 lg:grid-cols-[1fr_2fr]">
              <h2 className="font-heading text-2xl font-medium sm:text-3xl">{u.outcome}</h2>
              <ul className="flex flex-col gap-4">
                {item.outcome.map((point) => (
                  <li key={point} className="flex gap-3 text-base leading-relaxed sm:text-lg">
                    <span className={`mt-2.5 h-2 w-2 flex-none rounded-full ${TONE_BAR[item.tone]}`} aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </article>

      <CtaBand heading={u.cta} lang={lang} labels={{ talkToUs: c.talkToUs, requestAutomation: c.requestAutomation }} />

      <section className="px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-2xl font-medium">{u.others}</h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {others.map((other) => (
              <Link
                key={other.slug}
                href={href(`/casos/${other.slug}`)}
                className="group rounded-2xl border border-black/10 bg-brand-surface p-6 transition-shadow hover:shadow-lg sm:p-8"
              >
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-muted">{other.sector}</p>
                <h3 className="mt-2 font-heading text-xl font-medium group-hover:text-brand-indigo-deep">
                  {other.client}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-brand-muted">{other.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
