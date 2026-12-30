import { NextResponse } from "next/server";
import { getPublicSiteState } from "@/lib/site-state";

/** Oferta y fecha especial activas, para los efectos de la web (se pide desde el navegador). */
export async function GET(request: Request) {
  const lang = new URL(request.url).searchParams.get("lang");
  const { offer, season, discounts } = await getPublicSiteState();
  // La oferta en el idioma de la página, si se ha escrito en el CRM.
  const translated = offer && (lang === "ca" || lang === "en") ? offer.translations?.[lang] : undefined;
  const localizedOffer =
    offer && translated?.text?.trim()
      ? { ...offer, text: translated.text, ctaLabel: translated.ctaLabel?.trim() || offer.ctaLabel }
      : offer;
  return NextResponse.json(
    { offer: localizedOffer, season, discounts },
    { headers: { "Cache-Control": "public, max-age=60, s-maxage=60" } }
  );
}
