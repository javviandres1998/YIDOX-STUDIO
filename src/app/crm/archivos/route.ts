import { getCurrentUser } from "@/lib/auth";
import { getDb, getEnv } from "@/lib/db";

const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED = ["application/pdf", "image/png", "image/jpeg", "image/webp"];
const KINDS = ["factura", "contrato", "documento"];

/** Sube un archivo a R2 (factura de un cobro, contrato o documento de un cliente). */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Tu sesión ha caducado." }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!form || !(file instanceof File) || file.size === 0) return Response.json({ error: "Elige un archivo." }, { status: 400 });
  if (file.size > MAX_SIZE) return Response.json({ error: "Máximo 10 MB por archivo." }, { status: 400 });
  if (!ALLOWED.includes(file.type)) return Response.json({ error: "Solo PDF o imágenes (PNG, JPG, WebP)." }, { status: 400 });

  const db = await getDb();
  const paymentId = Number(form.get("paymentId")) || null;
  let clientId = Number(form.get("clientId")) || null;
  const projectId = Number(form.get("projectId")) || null;
  if (paymentId) {
    const payment = await db.prepare("SELECT client_id FROM payments WHERE id = ?").bind(paymentId).first<{ client_id: number }>();
    if (!payment) return Response.json({ error: "Ese cobro ya no existe." }, { status: 404 });
    clientId = payment.client_id;
  }
  if (!clientId) return Response.json({ error: "Falta el cliente." }, { status: 400 });

  const kindValue = String(form.get("kind") ?? "");
  const kind = paymentId ? "factura" : KINDS.includes(kindValue) ? kindValue : "documento";
  const name = file.name.replace(/[^\p{L}\p{N} ._()-]/gu, "_").slice(0, 120) || "archivo";
  const key = `clientes/${clientId}/${crypto.randomUUID()}-${name}`;

  const env = await getEnv();
  await env.FILES.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } });
  await db
    .prepare("INSERT INTO files (client_id, payment_id, project_id, kind, name, storage_key, size, content_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(clientId, paymentId, projectId, kind, name, key, file.size, file.type)
    .run();
  return Response.json({ ok: true });
}
