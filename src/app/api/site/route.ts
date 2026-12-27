import { NextResponse } from "next/server";
import { getPublicSiteState } from "@/lib/site-state";

/** Oferta y fecha especial activas, para los efectos de la web (se pide desde el navegador). */
export async function GET() {
  const { offer, season, discounts } = await getPublicSiteState();
  return NextResponse.json(
    { offer, season, discounts },
    { headers: { "Cache-Control": "public, max-age=60, s-maxage=60" } }
  );
}
