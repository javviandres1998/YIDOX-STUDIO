import "server-only";
import { getDb } from "@/lib/db";
import { todayInSpain } from "@/lib/seasons";

function shiftDay(day: string, offset: number) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export type Breakdown = { label: string; visitors: number; views: number }[];

/** Lo que trae cada procedencia: visitantes y lo que consiguen. */
export type ChannelRow = { label: string; visitors: number; leads: number; downloads: number; whatsapp: number };

/** Visitas y solicitudes que trae cada post de LinkedIn (enlaces con utm_campaign=post-ID). */
export type CampaignRow = { postId: number; title: string; visitors: number; leads: number; downloads: number };

export type VisitStats = {
  days: number;
  start: string;
  end: string;
  visitors: number;
  views: number;
  previousVisitors: number;
  leads: number;
  whatsapp: number;
  today: number;
  daily: { day: string; visitors: number; views: number }[];
  pages: Breakdown;
  sources: Breakdown;
  devices: Breakdown;
  places: Breakdown;
  channels: ChannelRow[];
  /** Solicitudes del periodo de las que no sabemos la procedencia (anteriores a medirlo, o de otro día). */
  leadsUnknown: number;
  campaigns: CampaignRow[];
};

/** Resumen de visitas de los últimos `days` días (incluido hoy). */
export async function getVisitStats(days: number): Promise<VisitStats> {
  const db = await getDb();
  const end = todayInSpain();
  const start = shiftDay(end, -(days - 1));
  const previousStart = shiftDay(start, -days);
  const previousEnd = shiftDay(start, -1);

  const breakdown = (column: string, limit = 8) =>
    db
      .prepare(
        `SELECT ${column} AS label, COUNT(DISTINCT day || visitor) AS visitors, COUNT(*) AS views
         FROM page_views WHERE day BETWEEN ? AND ? AND ${column} IS NOT NULL
         GROUP BY ${column} ORDER BY visitors DESC, views DESC LIMIT ${limit}`
      )
      .bind(start, end)
      .all<{ label: string; visitors: number; views: number }>()
      .then((result) => result.results);

  const [totals, previous, today, daily, pages, sources, devices, places, leads, whatsapp] = await Promise.all([
    db
      .prepare("SELECT COUNT(DISTINCT day || visitor) AS visitors, COUNT(*) AS views FROM page_views WHERE day BETWEEN ? AND ?")
      .bind(start, end)
      .first<{ visitors: number; views: number }>(),
    db
      .prepare("SELECT COUNT(DISTINCT day || visitor) AS visitors FROM page_views WHERE day BETWEEN ? AND ?")
      .bind(previousStart, previousEnd)
      .first<{ visitors: number }>(),
    db.prepare("SELECT COUNT(DISTINCT visitor) AS visitors FROM page_views WHERE day = ?").bind(end).first<{ visitors: number }>(),
    db
      .prepare("SELECT day, COUNT(DISTINCT visitor) AS visitors, COUNT(*) AS views FROM page_views WHERE day BETWEEN ? AND ? GROUP BY day")
      .bind(start, end)
      .all<{ day: string; visitors: number; views: number }>(),
    breakdown("path"),
    breakdown("source"),
    breakdown("device", 3),
    breakdown("CASE WHEN city IS NOT NULL THEN city || ' (' || COALESCE(country, '?') || ')' ELSE country END"),
    db
      .prepare("SELECT COUNT(*) AS total FROM leads WHERE source IN ('web', 'test') AND date(created_at) BETWEEN ? AND ?")
      .bind(start, end)
      .first<{ total: number }>(),
    db
      .prepare("SELECT COUNT(*) AS total FROM site_events WHERE kind = 'whatsapp' AND day BETWEEN ? AND ?")
      .bind(start, end)
      .first<{ total: number }>()
      .catch(() => null),
  ]);

  const [channels, campaigns] = await Promise.all([getChannels(start, end), getCampaigns(start, end)]);

  const byDay = new Map(daily.results.map((row) => [row.day, row]));
  const filled = Array.from({ length: days }, (_, index) => {
    const day = shiftDay(start, index);
    return byDay.get(day) ?? { day, visitors: 0, views: 0 };
  });

  return {
    days,
    start,
    end,
    visitors: totals?.visitors ?? 0,
    views: totals?.views ?? 0,
    previousVisitors: previous?.visitors ?? 0,
    leads: leads?.total ?? 0,
    whatsapp: whatsapp?.total ?? 0,
    today: today?.visitors ?? 0,
    daily: filled,
    pages,
    sources,
    devices,
    places,
    channels: channels.rows,
    leadsUnknown: channels.unknown,
    campaigns,
  };
}

async function countBy(sql: string, start: string, end: string) {
  const db = await getDb();
  try {
    const { results } = await db.prepare(sql).bind(start, end).all<{ label: string | null; total: number }>();
    return results;
  } catch {
    return [];
  }
}

/** Por procedencia: visitantes, solicitudes, descargas de la guía y clics en WhatsApp. */
async function getChannels(start: string, end: string) {
  const db = await getDb();
  const [visitors, leads, downloads, whatsapp] = await Promise.all([
    db
      .prepare(
        `SELECT source AS label, COUNT(DISTINCT day || visitor) AS total FROM page_views
         WHERE day BETWEEN ? AND ? AND source IS NOT NULL GROUP BY source`
      )
      .bind(start, end)
      .all<{ label: string; total: number }>()
      .then((result) => result.results),
    countBy("SELECT visit_source AS label, COUNT(*) AS total FROM leads WHERE source IN ('web', 'test') AND date(created_at) BETWEEN ? AND ? GROUP BY visit_source", start, end),
    countBy("SELECT visit_source AS label, COUNT(*) AS total FROM downloads WHERE date(created_at) BETWEEN ? AND ? GROUP BY visit_source", start, end),
    countBy("SELECT source AS label, COUNT(*) AS total FROM site_events WHERE kind = 'whatsapp' AND day BETWEEN ? AND ? GROUP BY source", start, end),
  ]);
  const rows = new Map<string, ChannelRow>();
  const row = (label: string) => {
    if (!rows.has(label)) rows.set(label, { label, visitors: 0, leads: 0, downloads: 0, whatsapp: 0 });
    return rows.get(label)!;
  };
  for (const item of visitors) row(item.label).visitors = item.total;
  for (const item of leads) if (item.label) row(item.label).leads = item.total;
  for (const item of downloads) if (item.label) row(item.label).downloads = item.total;
  for (const item of whatsapp) if (item.label) row(item.label).whatsapp = item.total;
  const unknown = leads.find((item) => !item.label)?.total ?? 0;
  return {
    rows: [...rows.values()].sort((a, b) => b.leads + b.downloads + b.whatsapp - (a.leads + a.downloads + a.whatsapp) || b.visitors - a.visitors),
    unknown,
  };
}

/** Posts de LinkedIn (y otras campañas post-ID) con lo que han traído en el periodo. */
async function getCampaigns(start: string, end: string): Promise<CampaignRow[]> {
  const db = await getDb();
  const [visitors, leads, downloads] = await Promise.all([
    countBy("SELECT campaign AS label, COUNT(DISTINCT day || visitor) AS total FROM page_views WHERE day BETWEEN ? AND ? AND campaign LIKE 'post-%' GROUP BY campaign", start, end),
    countBy("SELECT visit_campaign AS label, COUNT(*) AS total FROM leads WHERE date(created_at) BETWEEN ? AND ? AND visit_campaign LIKE 'post-%' GROUP BY visit_campaign", start, end),
    countBy("SELECT visit_campaign AS label, COUNT(*) AS total FROM downloads WHERE date(created_at) BETWEEN ? AND ? AND visit_campaign LIKE 'post-%' GROUP BY visit_campaign", start, end),
  ]);
  const ids = [...new Set([...visitors, ...leads, ...downloads].map((item) => Number(String(item.label).slice(5))).filter((id) => Number.isInteger(id) && id > 0))];
  if (!ids.length) return [];
  const { results: posts } = await db
    .prepare(`SELECT id, title FROM posts WHERE id IN (${ids.map(() => "?").join(",")})`)
    .bind(...ids)
    .all<{ id: number; title: string }>();
  const total = (list: { label: string | null; total: number }[], id: number) => list.find((item) => item.label === `post-${id}`)?.total ?? 0;
  return ids
    .map((id) => ({
      postId: id,
      title: posts.find((post) => post.id === id)?.title ?? `Artículo ${id} (borrado)`,
      visitors: total(visitors, id),
      leads: total(leads, id),
      downloads: total(downloads, id),
    }))
    .sort((a, b) => b.leads - a.leads || b.visitors - a.visitors);
}

/** Lo que ha traído un post de LinkedIn desde que se publicó (para el panel del artículo). */
export async function getCampaignTotals(postId: number) {
  const db = await getDb();
  const campaign = `post-${postId}`;
  try {
    const [visits, leads, downloads] = await Promise.all([
      db.prepare("SELECT COUNT(DISTINCT day || visitor) AS n FROM page_views WHERE campaign = ?").bind(campaign).first<{ n: number }>(),
      db.prepare("SELECT COUNT(*) AS n FROM leads WHERE visit_campaign = ?").bind(campaign).first<{ n: number }>(),
      db.prepare("SELECT COUNT(*) AS n FROM downloads WHERE visit_campaign = ?").bind(campaign).first<{ n: number }>(),
    ]);
    return { visitors: visits?.n ?? 0, leads: leads?.n ?? 0, downloads: downloads?.n ?? 0 };
  } catch {
    return { visitors: 0, leads: 0, downloads: 0 };
  }
}

/** Para el inicio del CRM: visitantes hoy y en los últimos 7 días. */
export async function getVisitSummary() {
  const db = await getDb();
  const today = todayInSpain();
  const weekStart = shiftDay(today, -6);
  const row = await db
    .prepare(
      "SELECT COUNT(DISTINCT CASE WHEN day = ? THEN visitor END) AS today, COUNT(DISTINCT day || visitor) AS week FROM page_views WHERE day BETWEEN ? AND ?"
    )
    .bind(today, weekStart, today)
    .first<{ today: number; week: number }>();
  return { today: row?.today ?? 0, week: row?.week ?? 0 };
}
