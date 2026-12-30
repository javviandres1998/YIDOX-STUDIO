import { NextResponse } from "next/server";
import { z } from "zod";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { saveOrigin, visitOrigin } from "@/lib/visit-origin";
import { checkRateLimit } from "@/lib/rate-limit";
import { saveGuideRequest } from "@/lib/downloads";
import { sendCalculatorEmail } from "@/lib/email";
import { notify } from "@/lib/push";
import { siteConfig } from "@/lib/site-config";
import { CALC_FIELDS, CALCULATOR_GUIDE, calculate, clampCalcInput } from "@/lib/calculator";
import { describeInputs, describeRecommendation, formatHours, formatMoney, formatYearMoney } from "@/lib/calculator-text";
import { fmt, localePath, toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().min(1).email().max(200),
  company: z.string().trim().max(150).optional().or(z.literal("")),
  marketing: z.boolean().default(false),
  website: z.string().max(500).optional().or(z.literal("")),
  lang: z.enum(["es", "ca", "en"]).optional(),
  input: z.object(Object.fromEntries(CALC_FIELDS.map((key) => [key, z.number()])) as Record<(typeof CALC_FIELDS)[number], z.ZodNumber>),
});

export async function POST(request: Request) {
  const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const lang = toLocale(body?.lang);
  const content = await getContent(lang);
  const t = content.ui.api;
  if (!(await checkRateLimit(`calculadora:${ip}`)).allowed) {
    return NextResponse.json({ error: t.tooMany }, { status: 429 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: t.checkForm, issues: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const data = parsed.data;
  if (data.website) return NextResponse.json({ ok: true }); // Honeypot: bot.

  // El resultado se vuelve a calcular aquí: no nos fiamos del que vea el navegador.
  const input = clampCalcInput(data.input);
  const result = calculate(input);

  let saved: Awaited<ReturnType<typeof saveGuideRequest>>;
  try {
    saved = await saveGuideRequest({
      guide: CALCULATOR_GUIDE,
      name: data.name,
      email: data.email,
      company: data.company || null,
      marketing: data.marketing,
      lang,
      details: JSON.stringify({ input, result }),
    });
  } catch (error) {
    console.error("[api/calculadora] Error guardando:", error);
    return NextResponse.json({ error: fmt(t.calcSaveFailed, { email: siteConfig.contact.email }) }, { status: 500 });
  }
  const { ctx } = await getCloudflareContext({ async: true });
  if (saved.isNew) ctx.waitUntil(visitOrigin(request).then((origin) => saveOrigin("downloads", saved.id, origin)));

  const c = content.ui.calculator;
  const e = content.ui.emails.calculator;
  const rec = describeRecommendation(result, c, content.pricing, content.ui.townPage.automationName, lang);
  const base = process.env.NODE_ENV === "production" ? siteConfig.domain : new URL(request.url).origin;
  const firstName = data.name.trim().split(/\s+/)[0] || data.name;
  const hours = formatHours(result.monthlyHours, lang);

  try {
    await sendCalculatorEmail(data.email.trim(), {
      texts: e,
      lang,
      firstName,
      hours,
      money: formatMoney(result.monthlyCost, lang),
      yearMoney: formatYearMoney(result.monthlyCost, lang),
      inputs: describeInputs(input, e, lang),
      percent: input.automatable,
      recoverHours: formatHours(result.recoverableHours, lang),
      recoverMoney: formatMoney(result.recoverableCost, lang),
      recommendTitle: rec.title,
      recommendText: rec.text,
      recommendPrice: rec.price,
      payback: rec.payback,
      recommendUrl: `${siteConfig.domain}${localePath(lang, rec.path)}`,
      recommendButton: c.seePlan,
      unsubscribeUrl: saved.subscribed ? `${base}${localePath(lang, "/guia/baja")}?t=${saved.token}` : null,
      whatsappLabel: content.ui.emails.guide.whatsapp,
      bookingLabel: content.ui.emails.guide.booking,
      signRole: content.ui.emails.guide.signRole,
      tagline: content.ui.emails.guide.tagline,
      unsubscribeLabel: content.ui.emails.guide.unsubscribe,
    });
  } catch (error) {
    console.error("[api/calculadora] Error enviando el informe:", error);
    return NextResponse.json({ error: fmt(t.guideSendFailed, { email: siteConfig.contact.email }) }, { status: 502 });
  }

  ctx.waitUntil(
    notify({
      title: `Calculadora${lang === "es" ? "" : ` (${lang.toUpperCase()})`}: ${data.company || data.name}`,
      body: `${hours} h/mes perdidas · ${rec.title}${data.marketing ? " · acepta novedades" : ""}`,
      url: "/crm/descargas",
      tag: `descarga-${saved.id}`,
    }).catch((error) => console.error("[api/calculadora] Error enviando el aviso:", error))
  );

  return NextResponse.json({ ok: true });
}
