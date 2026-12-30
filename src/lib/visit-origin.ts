import "server-only";
import { getDb } from "@/lib/db";
import { todayInSpain } from "@/lib/seasons";

/**
 * Identificador anónimo del visitante para un día. La "sal" cambia cada día: el mismo
 * visitante no se puede seguir de un día a otro y, sin la sal secreta, no se recupera la IP.
 */
export async function dailyVisitorId(day: string, ip: string, userAgent: string) {
  const salt = process.env.ANALYTICS_SALT || "yidox";
  const data = new TextEncoder().encode(`${salt}:${day}:${ip}:${userAgent}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest).slice(0, 8), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function requestIp(request: Request) {
  return request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
}

export type VisitOrigin = { source: string | null; campaign: string | null };

/**
 * De dónde llegó hoy quien hace esta petición (formulario, guía, WhatsApp): la procedencia
 * de su primera página del día. Sin cookies. Si no se encuentra, devuelve nulos.
 */
export async function visitOrigin(request: Request): Promise<VisitOrigin> {
  try {
    const day = todayInSpain();
    const visitor = await dailyVisitorId(day, requestIp(request), request.headers.get("user-agent") ?? "");
    const db = await getDb();
    const row = await db
      .prepare("SELECT source, campaign FROM page_views WHERE day = ? AND visitor = ? AND source IS NOT NULL ORDER BY created_at LIMIT 1")
      .bind(day, visitor)
      .first<{ source: string; campaign: string | null }>();
    return { source: row?.source ?? null, campaign: row?.campaign ?? null };
  } catch (error) {
    console.error("[visit-origin]", error);
    return { source: null, campaign: null };
  }
}

/** Apunta la procedencia en una fila ya guardada (leads, downloads). Nunca lanza error. */
export async function saveOrigin(table: "leads" | "downloads", id: number, origin: VisitOrigin) {
  if (!origin.source) return;
  try {
    const db = await getDb();
    await db
      .prepare(`UPDATE ${table} SET visit_source = COALESCE(visit_source, ?), visit_campaign = COALESCE(visit_campaign, ?) WHERE id = ?`)
      .bind(origin.source, origin.campaign, id)
      .run();
  } catch (error) {
    console.error("[visit-origin] No se pudo guardar la procedencia:", error);
  }
}
