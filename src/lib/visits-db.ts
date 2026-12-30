import "server-only";
import { getDb } from "@/lib/db";
import { todayInSpain } from "@/lib/seasons";

function shiftDay(day: string, offset: number) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export type Breakdown = { label: string; visitors: number; views: number }[];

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
  };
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
