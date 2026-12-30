import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { fmt, toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";
import { pageMetadata } from "@/i18n/seo";

type Props = PageProps<"/[lang]/privacidad">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const page = (await getContent(lang)).ui.legal.privacy;
  return pageMetadata({ lang, path: "/privacidad", title: page.title, description: page.description });
}

export default async function Page({ params }: Props) {
  const lang = toLocale((await params).lang);
  const { legal } = (await getContent(lang)).ui;
  const page = legal.privacy;
  return <LegalPage lang={lang} title={page.title} updated={fmt(legal.updated, { date: page.date })} body={page.body} />;
}
