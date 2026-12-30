import Link from "next/link";
import { Eyebrow } from "@/components/Eyebrow";
import { GuideCover } from "@/components/guide/GuideCover";
import { GuideForm } from "@/components/guide/GuideForm";
import { MAIN_GUIDE } from "@/data/guides";
import { localePath, type Locale } from "@/i18n/config";
import type { Content } from "@/i18n/content";

/** Sección de la portada para descargar la guía gratuita. */
export function GuideBand({ lang, t }: { lang: Locale; t: Content }) {
  const g = t.ui.guide;
  return (
    <section id="guia" className="bg-brand-mist px-6 py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-10 rounded-[2rem] bg-brand-surface p-6 ring-1 ring-black/5 sm:p-10 lg:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] lg:gap-14 lg:p-14">
        <div className="mx-auto w-full max-w-[11rem] lg:max-w-none">
          <GuideCover t={g} />
        </div>
        <div>
          <Eyebrow>{g.eyebrow}</Eyebrow>
          <h2 className="mt-3 text-balance font-heading text-3xl font-medium leading-tight sm:text-4xl">{g.title}</h2>
          <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-brand-muted">
            {g.description}{" "}
            <Link href={localePath(lang, MAIN_GUIDE.landing)} className="font-medium text-brand-ink underline decoration-brand-coral decoration-2 underline-offset-4">
              {g.seeInside}
            </Link>
          </p>
          <div className="mt-7 max-w-2xl">
            <GuideForm compact lang={lang} t={g} common={t.ui.common} />
          </div>
          <p className="mt-6 text-sm text-brand-muted">
            {g.calculatorLead}{" "}
            <Link href={localePath(lang, "/calculadora")} className="font-medium text-brand-ink underline decoration-brand-coral decoration-2 underline-offset-4">
              {g.calculatorLink}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
