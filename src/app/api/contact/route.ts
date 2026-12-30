import { NextResponse } from "next/server";
import { contactFormSchema } from "@/lib/validation";
import { sendContactEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { siteConfig } from "@/lib/site-config";
import { getDb } from "@/lib/db";
import { createOpportunity, findOrCreateClient } from "@/lib/sales-db";
import { notify } from "@/lib/push";
import { INTEREST_OPTIONS } from "@/data/pricing";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { sendNewLeadToN8n } from "@/lib/n8n";
import { saveOrigin, visitOrigin } from "@/lib/visit-origin";
import { fmt, toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";

export async function POST(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0]?.trim() || "unknown";

  // Idioma de la página: sale de la dirección desde la que se envía (para los mensajes de error).
  const refererLang = toLocale(new URL(request.headers.get("referer") ?? "http://x/").pathname.split("/")[1]);
  let t = (await getContent(refererLang)).ui.api;

  const rateLimit = checkRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: t.tooMany },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds ?? 60) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: t.invalidRequest }, { status: 400 });
  }

  const parsed = contactFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: t.checkForm, issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  // Honeypot: si el campo trampa llega relleno, respondemos como si todo
  // hubiera ido bien pero no enviamos ningún email ni hacemos nada más.
  if (parsed.data.website) {
    return NextResponse.json({ ok: true });
  }

  const { name, email, company, interest, message } = parsed.data;
  const lang = toLocale(parsed.data.lang);
  if (lang !== refererLang) t = (await getContent(lang)).ui.api;

  // 1) La solicitud entra en el CRM. 2) Te llega el aviso por email.
  // Basta con que una de las dos funcione para no perder el contacto.
  let saved = false;
  try {
    const db = await getDb();
    // Si ya era cliente (mismo email), la oportunidad nueva va a su ficha.
    const clientId = await findOrCreateClient(db, { name, company, email });
    const leadId = await createOpportunity(db, { clientId, interest: interest || null, message, source: "web", lang });
    saved = true;
    // Aviso al móvil (si está activado) sin hacer esperar a quien envía el formulario.
    const { ctx } = await getCloudflareContext({ async: true });
    ctx.waitUntil(visitOrigin(request).then((origin) => saveOrigin("leads", leadId, origin)));
    ctx.waitUntil(
      notify({
        title: `Nueva solicitud${lang === "es" ? "" : ` (${lang.toUpperCase()})`}: ${company || name}`,
        body: [company ? name : null, interest ? INTEREST_OPTIONS.find((option) => option.value === interest)?.label : null, message.slice(0, 120)].filter(Boolean).join(" · "),
        url: `/crm/embudo/${leadId}`,
        tag: `lead-${leadId}`,
      }).catch((error) => console.error("[api/contact] Error enviando el aviso:", error))
    );
    ctx.waitUntil(
      sendNewLeadToN8n({ leadId, nombre: name, email, telefono: null, empresa: company || null, interes: interest || null, mensaje: message, origen: "web" })
    );
  } catch (error) {
    console.error("[api/contact] Error guardando la solicitud en el CRM:", error);
  }

  try {
    await sendContactEmail(parsed.data);
  } catch (error) {
    console.error("[api/contact] Error enviando el email:", error);
    if (!saved) {
      return NextResponse.json(
        { error: fmt(t.contactFailed, { email: siteConfig.contact.email }) },
        { status: 502 }
      );
    }
  }

  return NextResponse.json({ ok: true });
}
