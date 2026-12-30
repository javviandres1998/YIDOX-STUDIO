import { Markdown } from "@/components/Markdown";
import { NoCopy } from "@/components/site/NoCopy";
import { siteConfig } from "@/lib/site-config";
import { fmt, localePath, type Locale } from "@/i18n/config";

/** Página legal (aviso legal, privacidad, cookies): texto en Markdown con los datos del titular. */
export function LegalPage({ lang, title, updated, body }: { lang: Locale; title: string; updated: string; body: string }) {
  const filled = fmt(body, {
    holder: siteConfig.legal.holder,
    nif: siteConfig.legal.nif,
    address: siteConfig.legal.address,
    email: siteConfig.contact.email,
    phone: siteConfig.contact.phone,
    site: siteConfig.domain,
    domain: siteConfig.domain.replace("https://", ""),
  })
    // Los enlaces internas llevan al mismo idioma de la página.
    .replace(/\]\((\/[^)\s]*)\)/g, (_whole, path: string) => `](${localePath(lang, path)})`);
  return (
    <div className="mx-auto max-w-3xl px-6 pb-24 pt-40">
      <NoCopy>
        <h1 className="font-heading text-3xl font-medium">{title}</h1>
        <p className="mt-2 text-sm text-brand-muted">{updated}</p>
        <div className="mt-10">
          <Markdown source={filled} />
        </div>
      </NoCopy>
    </div>
  );
}
