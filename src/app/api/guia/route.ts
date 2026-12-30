import { NextResponse } from "next/server";
import { z } from "zod";
import { saveOrigin, visitOrigin } from "@/lib/visit-origin";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { checkRateLimit } from "@/lib/rate-limit";
import { saveGuideRequest } from "@/lib/downloads";
import { sendGuideEmail } from "@/lib/email";
import { notify } from "@/lib/push";
import { siteConfig } from "@/lib/site-config";
import { getGuide } from "@/data/guides";
import { fmt, localePath, toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";

const schema = z.object({
  guide: z.string().max(80),
  name: z.string().trim().min(2, "Escribe tu nombre.").max(100),
  email: z.string().trim().min(1, "Introduce tu email.").email("Introduce un email válido.").max(200),
  company: z.string().trim().max(150).optional().or(z.literal("")),
  marketing: z.boolean().default(false),
  website: z.string().max(500).optional().or(z.literal("")),
  lang: z.enum(["es", "ca", "en"]).optional(),
});

export async function POST(request: Request) {
  const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const lang = toLocale(body?.lang);
  const content = await getContent(lang);
  const t = content.ui.api;
  const rateLimit = await checkRateLimit(`guia:${ip}`);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: t.tooMany }, { status: 429 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: t.checkForm, issues: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const data = parsed.data;
  if (data.website) return NextResponse.json({ ok: true }); // Honeypot: bot.
  const guide = getGuide(data.guide);
  if (!guide) return NextResponse.json({ error: t.guideNotFound }, { status: 404 });

  let saved: Awaited<ReturnType<typeof saveGuideRequest>>;
  try {
    saved = await saveGuideRequest({ guide: guide.slug, name: data.name, email: data.email, company: data.company || null, marketing: data.marketing, lang });
  } catch (error) {
    console.error("[api/guia] Error guardando la descarga:", error);
    return NextResponse.json({ error: fmt(t.guideSaveFailed, { email: siteConfig.contact.email }) }, { status: 500 });
  }
  if (saved.isNew) {
    const { ctx } = await getCloudflareContext({ async: true });
    ctx.waitUntil(visitOrigin(request).then((origin) => saveOrigin("downloads", saved.id, origin)));
  }

  const origin = new URL(request.url).origin;
  const base = process.env.NODE_ENV === "production" ? siteConfig.domain : origin;
  try {
    await sendGuideEmail({
      to: data.email,
      name: data.name,
      guideTitle: content.ui.guide.title,
      pages: guide.pages,
      downloadUrl: `${base}${localePath(lang, "/guia/descargar")}?t=${saved.token}`,
      unsubscribeUrl: saved.subscribed ? `${base}${localePath(lang, "/guia/baja")}?t=${saved.token}` : null,
      lang,
      texts: content.ui.emails.guide,
    });
  } catch (error) {
    console.error("[api/guia] Error enviando la guía:", error);
    return NextResponse.json(
      { error: fmt(t.guideSendFailed, { email: siteConfig.contact.email }) },
      { status: 502 }
    );
  }

  if (saved.isNew) {
    const { ctx } = await getCloudflareContext({ async: true });
    ctx.waitUntil(
      notify({
        title: `Nueva descarga de la guía${lang === "es" ? "" : ` (${lang.toUpperCase()})`}: ${data.company || data.name}`,
        body: `${data.name}${data.company ? ` · ${data.company}` : ""}${data.marketing ? " · acepta novedades" : ""}`,
        url: "/crm/descargas",
        tag: `descarga-${saved.id}`,
      }).catch((error) => console.error("[api/guia] Error enviando el aviso:", error))
    );
  }

  return NextResponse.json({ ok: true });
}
