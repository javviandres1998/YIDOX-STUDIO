import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getDb } from "@/lib/db";
import { classifyDevice, classifySource, isBot } from "@/lib/analytics";
import { todayInSpain } from "@/lib/seasons";
import { siteConfig } from "@/lib/site-config";

const RETENTION_DAYS = 400;

async function dailyVisitorId(day: string, ip: string, userAgent: string) {
  // La "sal" cambia cada día: el mismo visitante no se puede seguir de un día a otro
  // y, sin la sal secreta, el hash no permite recuperar la IP.
  const salt = process.env.ANALYTICS_SALT || "yidox";
  const data = new TextEncoder().encode(`${salt}:${day}:${ip}:${userAgent}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest).slice(0, 8), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Cuenta una página vista. Siempre responde 204: nunca molesta a la web. */
export async function POST(request: Request) {
  try {
    const userAgent = request.headers.get("user-agent") ?? "";
    // Ni robots ni tus propias visitas (si tienes la sesión del CRM abierta).
    if (isBot(userAgent) || request.headers.get("cookie")?.includes("yx_crm_session=")) {
      return new Response(null, { status: 204 });
    }

    const body = (await request.json().catch(() => ({}))) as { path?: string; referrer?: string; utm?: string | null; landing?: boolean };
    const path = typeof body.path === "string" && body.path.startsWith("/") ? body.path.slice(0, 200) : null;
    if (!path || path.startsWith("/crm") || path.startsWith("/api")) return new Response(null, { status: 204 });

    const day = todayInSpain();
    const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
    const { cf } = await getCloudflareContext({ async: true });
    const ownHost = siteConfig.domain.replace(/^https?:\/\/(www\.)?/, "");

    const db = await getDb();
    await db
      .prepare("INSERT INTO page_views (day, created_at, path, source, device, country, city, visitor) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(
        day,
        Date.now(),
        path,
        // La procedencia solo cuenta en la primera página de la visita; al navegar por dentro no hay origen.
        body.landing === false
          ? null
          : classifySource(typeof body.referrer === "string" ? body.referrer : "", typeof body.utm === "string" ? body.utm : null, ownHost),
        classifyDevice(userAgent),
        (cf?.country as string | undefined) ?? null,
        (cf?.city as string | undefined) ?? null,
        await dailyVisitorId(day, ip, userAgent)
      )
      .run();

    // De vez en cuando se borran las visitas de hace más de un año.
    if (Math.random() < 0.01) {
      const cutoff = new Date(Date.now() - RETENTION_DAYS * 86_400_000).toISOString().slice(0, 10);
      await db.prepare("DELETE FROM page_views WHERE day < ?").bind(cutoff).run();
    }
  } catch (error) {
    console.error("[api/track]", error);
  }
  return new Response(null, { status: 204 });
}
