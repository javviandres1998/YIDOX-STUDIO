import { NextResponse } from "next/server";
import { isN8nAuthorized } from "@/lib/n8n";
import { buildBrief, nextTopic } from "@/lib/blog-n8n";

/**
 * Entrada privada para n8n: el siguiente tema pendiente del blog y los datos reales
 * que la IA puede usar para escribir el borrador. Cabecera: Authorization: Bearer N8N_SECRET.
 * Si no quedan temas devuelve { tema: null }.
 */
export async function GET(request: Request) {
  if (!(await isN8nAuthorized(request))) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const topic = await nextTopic();
  if (!topic) return NextResponse.json({ tema: null });
  return NextResponse.json(await buildBrief(topic), { headers: { "Cache-Control": "no-store" } });
}
