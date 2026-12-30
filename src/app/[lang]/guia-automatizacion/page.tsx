import type { Metadata } from "next";
import { Eyebrow } from "@/components/Eyebrow";
import { GuideCover } from "@/components/guide/GuideCover";
import { GuideForm } from "@/components/guide/GuideForm";
import { MAIN_GUIDE } from "@/data/guides";
import { fmt, toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";
import { pageMetadata } from "@/i18n/seo";

type Props = PageProps<"/[lang]/guia-automatizacion">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const { ui } = await getContent(lang);
  return pageMetadata({ lang, path: MAIN_GUIDE.landing, title: ui.guide.pageTitle, description: ui.guide.pageDescription });
}

export default async function GuidePage({ params, searchParams }: Props) {
  const lang = toLocale((await params).lang);
  const { enlace } = (await searchParams) as { enlace?: string };
  const t = await getContent(lang);
  const g = t.ui.guide;
  return (
    <section className="bg-brand-mist px-6 pb-24 pt-32 sm:pb-32 sm:pt-40">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
        <div className="mx-auto w-full max-w-[16rem] sm:max-w-xs lg:order-2 lg:max-w-sm">
          <GuideCover t={g} />
        </div>
        <div className="lg:order-1">
          <Eyebrow>{fmt(g.pageEyebrow, { pages: MAIN_GUIDE.pages })}</Eyebrow>
          <h1 className="mt-4 text-balance font-heading text-4xl font-medium leading-tight sm:text-5xl">{g.title}</h1>
          <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">{g.pageLead}</p>
          <ul className="mt-6 flex flex-col gap-2.5 text-sm sm:text-base">
            {g.inside.map((item) => (
              <li key={item} className="flex gap-3 leading-relaxed">
                <span className="mt-0.5 font-semibold text-brand-accent" aria-hidden="true">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {g.languageNote && (
            <p className="mt-5 rounded-xl border border-black/10 bg-brand-surface/70 px-4 py-3 text-sm text-brand-muted">{g.languageNote}</p>
          )}
          <div className="mt-8 rounded-3xl border border-black/10 bg-brand-surface p-6 sm:p-8">
            {enlace === "no-valido" && (
              <p className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">{g.invalidLink}</p>
            )}
            <GuideForm lang={lang} t={g} common={t.ui.common} />
          </div>
        </div>
      </div>
    </section>
  );
}
