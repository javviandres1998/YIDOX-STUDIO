import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { SiteExtras } from "@/components/site/SiteExtras";
import { PageViewTracker } from "@/components/site/PageViewTracker";
import { buildOrganizationJsonLd } from "@/lib/jsonld";

/** Web pública: menú, pie, y los extras que se controlan desde el CRM (oferta y fechas especiales). */
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <JsonLd data={buildOrganizationJsonLd()} />
      <Nav />
      <main className="flex-1">{children}</main>
      <Footer />
      <SiteExtras />
      <PageViewTracker />
    </>
  );
}
