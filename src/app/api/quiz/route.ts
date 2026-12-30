import { NextResponse } from "next/server";
import { fmt, toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";

const LANGUAGE_NAMES = { es: "español", ca: "catalán", en: "inglés" } as const;
import { z } from "zod";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { checkRateLimit } from "@/lib/rate-limit";
import { getDb } from "@/lib/db";
import { createOpportunity, findOrCreateClient } from "@/lib/sales-db";
import { saveOrigin, visitOrigin } from "@/lib/visit-origin";
import { notify } from "@/lib/push";
import { sendNewLeadToN8n } from "@/lib/n8n";
import { sendQuizEmail } from "@/lib/email";
import { siteConfig } from "@/lib/site-config";
import { describeAnswers, isValidAnswers, recommend } from "@/data/quiz";

const schema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre.").max(100),
  email: z.string().trim().min(1, "Introduce tu email.").email("Introduce un email válido.").max(200),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  company: z.string().trim().max(150).optional().or(z.literal("")),
  comment: z.string().trim().max(1500).optional().or(z.literal("")),
  website: z.string().max(500).optional().or(z.literal("")),
  answers: z.object({
    sector: z.string().max(40),
    web: z.string().max(40),
    pains: z.array(z.string().max(40)).max(6),
    team: z.string().max(40),
    timing: z.string().max(40),
  }),
  lang: z.enum(["es", "ca", "en"]).optional(),
});

export async function POST(request: Request) {
  const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const lang = toLocale(body?.lang);
  const t = (await getContent(lang)).ui.api;
  const rateLimit = await checkRateLimit(`quiz:${ip}`);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: t.tooMany }, { status: 429 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: t.checkForm, issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }
  const data = parsed.data;
  if (data.website) return NextResponse.json({ ok: true }); // Honeypot: bot.
  if (!isValidAnswers(data.answers)) return NextResponse.json({ error: t.invalidAnswers }, { status: 400 });

  const result = recommend(data.answers);
  // En el CRM, siempre en español (con el idioma de la persona apuntado).
  const message = describeAnswers(data.answers, result, data.comment || undefined) + (lang === "es" ? "" : `\n\nIdioma de la web: ${LANGUAGE_NAMES[lang]} (contéstale en su idioma).`);
  const recommendation = `${result.name} (desde ${result.price})`;

  let saved = false;
  try {
    const db = await getDb();
    const clientId = await findOrCreateClient(db, { name: data.name, company: data.company || null, email: data.email, phone: data.phone || null });
    const leadId = await createOpportunity(db, { clientId, interest: result.pack, message, source: "test", lang });
    saved = true;
    const { ctx } = await getCloudflareContext({ async: true });
    ctx.waitUntil(visitOrigin(request).then((origin) => saveOrigin("leads", leadId, origin)));
    ctx.waitUntil(
      notify({
        title: `Test de la web${lang === "es" ? "" : ` (${lang.toUpperCase()})`}: ${data.company || data.name}`,
        body: `Recomendado: ${recommendation}`,
        url: `/crm/embudo/${leadId}`,
        tag: `lead-${leadId}`,
      }).catch((error) => console.error("[api/quiz] Error enviando el aviso:", error))
    );
    ctx.waitUntil(
      sendNewLeadToN8n({
        leadId,
        nombre: data.name,
        email: data.email,
        telefono: data.phone || null,
        empresa: data.company || null,
        interes: result.pack,
        mensaje: message,
        origen: "test",
      })
    );
  } catch (error) {
    console.error("[api/quiz] Error guardando la solicitud en el CRM:", error);
  }

  try {
    await sendQuizEmail({ name: data.name, email: data.email, phone: data.phone, company: data.company, recommendation, message });
  } catch (error) {
    console.error("[api/quiz] Error enviando el email:", error);
    if (!saved) {
      return NextResponse.json(
        { error: fmt(t.quizFailed, { email: siteConfig.contact.email }) },
        { status: 502 }
      );
    }
  }

  return NextResponse.json({ ok: true });
}
