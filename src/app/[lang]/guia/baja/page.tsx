import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { fmt, localePath, toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";

type Props = PageProps<"/[lang]/guia/baja">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ui } = await getContent(toLocale((await params).lang));
  return { title: ui.guide.unsubscribeTitle, robots: { index: false, follow: false } };
}

export default async function UnsubscribePage({ params, searchParams }: Props) {
  const lang = toLocale((await params).lang);
  const { t: token, hecho, error } = (await searchParams) as { t?: string; hecho?: string; error?: string };
  const { ui } = await getContent(lang);
  const g = ui.guide;
  return (
    <section className="px-6 pb-24 pt-36 sm:pt-44">
      <div className="mx-auto max-w-lg rounded-3xl border border-black/10 bg-brand-surface p-8 text-center sm:p-10">
        {hecho ? (
          <>
            <h1 className="font-heading text-3xl font-medium">{g.unsubscribedTitle}</h1>
            <p className="mt-4 text-pretty leading-relaxed text-brand-muted">{g.unsubscribedText}</p>
          </>
        ) : error || !token ? (
          <>
            <h1 className="font-heading text-3xl font-medium">{g.invalidTitle}</h1>
            <p className="mt-4 text-pretty leading-relaxed text-brand-muted">{fmt(g.invalidText, { email: siteConfig.contact.email })}</p>
          </>
        ) : (
          <>
            <h1 className="font-heading text-3xl font-medium">{g.confirmTitle}</h1>
            <p className="mt-4 text-pretty leading-relaxed text-brand-muted">{g.confirmText}</p>
            <form method="post" action="/api/guia/baja" className="mt-8">
              <input type="hidden" name="t" value={token} />
              <input type="hidden" name="lang" value={lang} />
              <button className="rounded-full bg-brand-ink px-8 py-3.5 text-sm font-semibold text-brand-paper transition-colors hover:bg-brand-indigo-deep">
                {g.confirmButton}
              </button>
            </form>
          </>
        )}
        <Link href={localePath(lang, "/")} className="mt-8 inline-block text-sm font-medium underline decoration-brand-coral decoration-2 underline-offset-4">
          {ui.common.backToSite}
        </Link>
      </div>
    </section>
  );
}
