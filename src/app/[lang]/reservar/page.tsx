import type { Metadata } from "next";
import { Eyebrow } from "@/components/Eyebrow";
import { BookingPicker } from "@/components/site/BookingPicker";
import { toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";
import { pageMetadata } from "@/i18n/seo";

type Props = PageProps<"/[lang]/reservar">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const { ui } = await getContent(lang);
  return pageMetadata({ lang, path: "/reservar", title: ui.booking.title, description: ui.booking.description });
}

export default async function ReservarPage({ params }: Props) {
  const lang = toLocale((await params).lang);
  const { ui } = await getContent(lang);
  const t = ui.booking;
  return (
    <section className="bg-brand-mist px-6 pb-24 pt-32 sm:pb-32 sm:pt-40">
      <div className="mx-auto max-w-3xl">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow className="justify-center">{t.eyebrow}</Eyebrow>
          <h1 className="mt-4 text-balance font-heading text-4xl font-medium leading-tight sm:text-5xl">{t.h1}</h1>
          <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">{t.lead}</p>
        </div>
        <div className="mt-10 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-8">
          <BookingPicker lang={lang} t={t} common={ui.common} />
        </div>
      </div>
    </section>
  );
}
