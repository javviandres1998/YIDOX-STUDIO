import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getDb } from "@/lib/db";
import { classifyDevice, classifySource, isBot } from "@/lib/analytics";
import { todayInSpain } from "@/lib/seasons";
import { checkTrackLimit } from "@/lib/rate-limit";
import { siteConfig } from "@/lib/site-config";
import { dailyVisitorId, requestIp } from "@/lib/visit-origin";

const RETENTION_DAYS = 400;

/** Cuenta una página vista. Siempre responde 204: nunca molesta a la web. */
export async function POST(request: Request) {
  try {
    const userAgent = request.headers.get("user-agent") ?? "";
    // Ni robots ni tus propias visitas (si tienes la sesión del CRM abierta).
    if (isBot(userAgent) || request.headers.get("cookie")?.includes("yx_crm_session=")) {
      return new Response(null, { status: 204 });
    }

    const body = (await request.json().catch(() => ({}))) as { path?: string; referrer?: string; utm?: string | null; campaign?: string | null; landing?: boolean };
    const path = typeof body.path === "string" && body.path.startsWith("/") ? body.path.slice(0, 200) : null;
    if (!path || path.startsWith("/crm") || path.startsWith("/api")) return new Response(null, { status: 204 });

    const day = todayInSpain();
    const ip = requestIp(request);
    if (!(await checkTrackLimit(`track:${ip}`))) return new Response(null, { status: 204 });
    const landing = body.landing !== false;
    const campaign = landing && typeof body.campaign === "string" ? body.campaign.replace(/[^\w.-]/g, "").slice(0, 60) || null : null;
    const { cf } = await getCloudflareContext({ async: true });
    const ownHost = siteConfig.domain.replace(/^https?:\/\/(www\.)?/, "");

    const db = await getDb();
    await db
      .prepare("INSERT INTO page_views (day, created_at, path, source, device, country, city, visitor, campaign) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(
        day,
        Date.now(),
        path,
        // La procedencia solo cuenta en la primera página de la visita; al navegar por dentro no hay origen.
        !landing
          ? null
          : classifySource(typeof body.referrer === "string" ? body.referrer : "", typeof body.utm === "string" ? body.utm : null, ownHost),
        classifyDevice(userAgent),
        (cf?.country as string | undefined) ?? null,
        (cf?.city as string | undefined) ?? null,
        await dailyVisitorId(day, ip, userAgent),
        campaign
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
