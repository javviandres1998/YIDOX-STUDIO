import { NextResponse } from "next/server";
import { z } from "zod";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getDb } from "@/lib/db";
import { createOpportunity, findOrCreateClient, logActivity } from "@/lib/sales-db";
import { isN8nAuthorized, sendNewLeadToN8n } from "@/lib/n8n";
import { notify } from "@/lib/push";
import { OPEN_STATUSES } from "@/data/crm";
import { INTEREST_OPTIONS } from "@/data/pricing";

/**
 * Entrada privada para n8n: crea una solicitud en el CRM.
 * Cabecera: Authorization: Bearer N8N_SECRET.
 * - Si `ref` ya existe (p. ej. el id del correo), no hace nada y devuelve la misma solicitud.
 * - Si el cliente ya tiene una oportunidad abierta, añade el mensaje a su historial en vez de duplicarla.
 */
const schema = z
  .object({
    name: z.string().trim().max(120).optional().default(""),
    email: z.string().trim().toLowerCase().email().max(200).optional().or(z.literal("")),
    phone: z.string().trim().max(40).optional().or(z.literal("")),
    company: z.string().trim().max(160).optional().or(z.literal("")),
    message: z.string().trim().min(1).max(5000),
    subject: z.string().trim().max(200).optional().or(z.literal("")),
    interest: z.string().trim().max(40).optional().or(z.literal("")),
    source: z.enum(["email", "whatsapp", "web", "llamada", "instagram", "linkedin", "recomendacion", "n8n"]).default("n8n"),
    ref: z.string().trim().max(200).optional().or(z.literal("")),
  })
  .refine((data) => data.email || data.phone, { message: "Hace falta email o teléfono." });

export async function POST(request: Request) {
  if (!(await isN8nAuthorized(request))) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON no válido." }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos no válidos.", issues: parsed.error.issues.map((issue) => `${issue.path.join(".") || "datos"}: ${issue.message}`) }, { status: 400 });
  }
  const data = parsed.data;
  const email = data.email || null;
  const phone = data.phone || null;
  const company = data.company || null;
  const ref = data.ref || null;
  const name = data.name || company || email || phone || "Sin nombre";
  const interest = INTEREST_OPTIONS.some((option) => option.value === data.interest) ? data.interest || null : null;
  const message = data.subject ? `${data.subject}\n\n${data.message}` : data.message;

  const db = await getDb();
  if (ref) {
    const seen = await db.prepare("SELECT id FROM leads WHERE external_ref = ?").bind(ref).first<{ id: number }>();
    if (seen) return NextResponse.json({ ok: true, leadId: seen.id, status: "repetida" });
  }

  const clientId = await findOrCreateClient(db, { name, company, email, phone });
  const open = OPEN_STATUSES.map(() => "?").join(", ");
  const existing = await db
    .prepare(`SELECT id FROM leads WHERE client_id = ? AND status IN (${open}) ORDER BY created_at DESC LIMIT 1`)
    .bind(clientId, ...OPEN_STATUSES)
    .first<{ id: number }>();

  if (existing) {
    const kind = data.source === "email" ? "email" : data.source === "whatsapp" ? "whatsapp" : "nota";
    await logActivity(db, clientId, existing.id, kind, `Nuevo mensaje recibido (${data.source}):\n${message.slice(0, 2000)}`, "n8n");
    return NextResponse.json({ ok: true, leadId: existing.id, status: "añadida_al_historial" });
  }

  let leadId: number;
  try {
    leadId = await createOpportunity(db, { clientId, interest, message, source: data.source, author: "n8n" });
    if (ref) await db.prepare("UPDATE leads SET external_ref = ? WHERE id = ?").bind(ref, leadId).run();
  } catch (error) {
    console.error("[api/n8n] Error creando la solicitud:", error);
    return NextResponse.json({ error: "No se pudo guardar." }, { status: 500 });
  }

  const { ctx } = await getCloudflareContext({ async: true });
  ctx.waitUntil(
    notify({
      title: `Nueva solicitud (${data.source === "email" ? "correo" : data.source}): ${company || name}`,
      body: message.slice(0, 140),
      url: `/crm/embudo/${leadId}`,
      tag: `lead-${leadId}`,
    }).catch((error) => console.error("[api/n8n] Error enviando el aviso:", error))
  );
  ctx.waitUntil(sendNewLeadToN8n({ leadId, nombre: name, email, telefono: phone, empresa: company, interes: interest, mensaje: message, origen: data.source }));

  return NextResponse.json({ ok: true, leadId, status: "creada" }, { status: 201 });
}
