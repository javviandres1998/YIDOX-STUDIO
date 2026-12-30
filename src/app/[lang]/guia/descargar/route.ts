import { getDownloadByToken, markDownloaded } from "@/lib/downloads";
import { getGuide, MAIN_GUIDE } from "@/data/guides";
import { localePath, toLocale } from "@/i18n/config";

/** Enlace personal del email: cuenta la descarga y lleva al PDF. */
export async function GET(request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const lang = toLocale((await params).lang);
  const token = new URL(request.url).searchParams.get("t") ?? "";
  const download = await getDownloadByToken(token).catch(() => null);
  if (!download) {
    return Response.redirect(new URL(`${localePath(lang, MAIN_GUIDE.landing)}?enlace=no-valido`, request.url), 302);
  }
  const guide = getGuide(download.guide) ?? MAIN_GUIDE;
  await markDownloaded(download.id).catch((error) => console.error("[guia/descargar]", error));
  return new Response(null, { status: 302, headers: { Location: new URL(guide.file, request.url).toString(), "Cache-Control": "no-store" } });
}
