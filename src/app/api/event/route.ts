import { getDb } from "@/lib/db";
import { isBot } from "@/lib/analytics";
import { todayInSpain } from "@/lib/seasons";
import { checkTrackLimit } from "@/lib/rate-limit";
import { requestIp, visitOrigin } from "@/lib/visit-origin";

const KINDS = new Set(["whatsapp"]);

/** Cuenta un clic en un botón de la web. Siempre responde 204: nunca molesta a la web. */
export async function POST(request: Request) {
  try {
    const userAgent = request.headers.get("user-agent") ?? "";
    if (isBot(userAgent) || request.headers.get("cookie")?.includes("yx_crm_session=")) {
      return new Response(null, { status: 204 });
    }
    const body = (await request.json().catch(() => ({}))) as { kind?: string; path?: string };
    if (!body.kind || !KINDS.has(body.kind)) return new Response(null, { status: 204 });
    const path = typeof body.path === "string" && body.path.startsWith("/") ? body.path.slice(0, 200) : null;
    if (!(await checkTrackLimit(`event:${requestIp(request)}`))) return new Response(null, { status: 204 });
    const db = await getDb();
    const origin = await visitOrigin(request);
    await db
      .prepare("INSERT INTO site_events (day, created_at, kind, path, source, campaign) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(todayInSpain(), Date.now(), body.kind, path, origin.source, origin.campaign)
      .run();
  } catch (error) {
    console.error("[api/event]", error);
  }
  return new Response(null, { status: 204 });
}
