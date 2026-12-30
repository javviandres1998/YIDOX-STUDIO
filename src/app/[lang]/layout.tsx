import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { SiteExtras } from "@/components/site/SiteExtras";
import { PageViewTracker } from "@/components/site/PageViewTracker";
import { buildOrganizationJsonLd } from "@/lib/jsonld";
import { isLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";

/** Web pública (en español, catalán o inglés): menú, pie y los extras que se controlan desde el CRM. */
export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = await getContent(lang);

  return (
    // `lang` en el contenedor: los lectores de pantalla leen cada página en su idioma.
    <div lang={lang} className="flex flex-1 flex-col">
      <JsonLd data={buildOrganizationJsonLd(t.ui.meta.homeDescription)} />
      <Nav lang={lang} t={t.ui.nav} />
      <main className="flex-1">{children}</main>
      <Footer lang={lang} t={t} />
      <SiteExtras lang={lang} t={{ ...t.ui.extras, whatsappMessage: t.ui.common.whatsappMessage }} hub={{ chat: t.ui.chat, booking: t.ui.booking, common: t.ui.common }} />
      <PageViewTracker />
    </div>
  );
}
