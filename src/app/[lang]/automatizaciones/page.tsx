import type { Metadata } from "next";
import { AutomationsGallery } from "@/components/AutomationsGallery";
import { CtaBand } from "@/components/CtaBand";
import { Eyebrow } from "@/components/Eyebrow";
import { toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";
import { absoluteUrl, pageMetadata } from "@/i18n/seo";

type Props = PageProps<"/[lang]/automatizaciones">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const { ui } = await getContent(lang);
  return pageMetadata({ lang, path: "/automatizaciones", title: ui.automationsPage.title, description: ui.automationsPage.description });
}

export default async function AutomatizacionesPage({ params }: Props) {
  const lang = toLocale((await params).lang);
  const t = await getContent(lang);
  const u = t.ui.automationsPage;
  return (
    <>
      <header className="px-6 pt-36 sm:pt-40">
        <div className="mx-auto max-w-6xl">
          <Eyebrow>{u.eyebrow}</Eyebrow>
          <h1 className="mt-4 max-w-3xl text-balance font-heading text-4xl font-medium leading-tight sm:text-5xl">{u.h1}</h1>
        </div>
      </header>
      <AutomationsGallery automations={t.automations} t={u} close={t.ui.common.close} pageUrl={absoluteUrl(lang, "/automatizaciones")} />
      <CtaBand heading={u.cta} lang={lang} labels={{ talkToUs: t.ui.common.talkToUs, requestAutomation: t.ui.common.requestAutomation }} />
    </>
  );
}
