import "server-only";
import { getDb } from "@/lib/db";
import { readSetting } from "@/lib/site-state";
import { todayInSpain } from "@/lib/seasons";
import { addDays } from "@/data/gestion";
import {
  DEFAULT_TEMPLATES,
  FOLLOW_UP_DAYS,
  WAIT_AFTER_LAST_DAYS,
  dedupeKey,
  detectSector,
  normalizeDomain,
  scoreProspect,
  type ProspectTemplates,
} from "@/data/prospeccion";

type Db = D1Database;

export type Prospect = {
  id: number;
  name: string;
  sector: string | null;
  category: string | null;
  city: string | null;
  address: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  contact_name: string | null;
  google_rating: number | null;
  google_reviews: number | null;
  employees: number | null;
  notes: string | null;
  status: string;
  score: number;
  score_manual: number | null;
  attempts: number;
  first_contact_at: string | null;
  last_contact_at: string | null;
  next_action_date: string | null;
  discard_reason: string | null;
  import_id: number | null;
  client_id: number | null;
  lead_id: number | null;
  created_at: string;
};

export type ImportRow = {
  name: string;
  category?: string | null;
  website?: string | null;
  phone?: string | null;
  email?: string | null;
  city?: string | null;
  address?: string | null;
  google_rating?: number | null;
  google_reviews?: number | null;
  employees?: number | null;
  contact_name?: string | null;
  notes?: string | null;
};

const clean = (value: string | null | undefined, max = 300) => {
  const text = (value ?? "").toString().trim().slice(0, max);
  return text || null;
};

/** Claves de empresas que ya son clientes, para no prospectarlas otra vez. */
async function clientKeys(db: Db) {
  const { results } = await db.prepare("SELECT name, website, phone, city, email FROM clients").all<{
    name: string;
    website: string | null;
    phone: string | null;
    city: string | null;
    email: string | null;
  }>();
  const keys = new Set<string>();
  for (const client of results) {
    const domain = normalizeDomain(client.website);
    if (domain) keys.add(`web:${domain}`);
    const digits = (client.phone ?? "").replace(/\D/g, "").slice(-9);
    if (digits.length === 9) keys.add(`tel:${digits}`);
    if (client.email) keys.add(`mail:${client.email.toLowerCase()}`);
  }
  return keys;
}

/** Inserta un bloque de filas. Las repetidas (o que ya son clientes) se saltan. */
export async function importProspects(db: Db, importId: number, rows: ImportRow[]) {
  const known = await clientKeys(db);
  const seen = new Set<string>();
  const statements: D1PreparedStatement[] = [];
  let skipped = 0;

  for (const raw of rows) {
    const name = clean(raw.name, 160);
    if (!name) {
      skipped++;
      continue;
    }
    const row = {
      name,
      category: clean(raw.category, 160),
      website: clean(raw.website, 300),
      phone: clean(raw.phone, 40),
      email: clean(raw.email, 160)?.toLowerCase() ?? null,
      city: clean(raw.city, 120),
      address: clean(raw.address, 300),
      google_rating: typeof raw.google_rating === "number" && raw.google_rating >= 0 && raw.google_rating <= 5 ? raw.google_rating : null,
      google_reviews: typeof raw.google_reviews === "number" && raw.google_reviews >= 0 ? Math.round(raw.google_reviews) : null,
      employees: typeof raw.employees === "number" && raw.employees >= 0 ? Math.round(raw.employees) : null,
      contact_name: clean(raw.contact_name, 120),
      notes: clean(raw.notes, 2000),
    };
    const key = dedupeKey(row);
    const emailKey = row.email ? `mail:${row.email}` : null;
    const phoneDigits = (row.phone ?? "").replace(/\D/g, "").slice(-9);
    if (seen.has(key) || known.has(key) || (emailKey && known.has(emailKey)) || (phoneDigits.length === 9 && known.has(`tel:${phoneDigits}`))) continue;
    seen.add(key);

    const sector = detectSector(row.category, row.name, row.notes);
    const score = scoreProspect({ ...row, sector }).total;
    statements.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO prospects (name, sector, category, city, address, website, phone, email, contact_name,
             google_rating, google_reviews, employees, notes, score, dedupe_key, import_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          row.name,
          sector,
          row.category,
          row.city,
          row.address,
          row.website,
          row.phone,
          row.email,
          row.contact_name,
          row.google_rating,
          row.google_reviews,
          row.employees,
          row.notes,
          score,
          key,
          importId
        )
    );
  }

  let created = 0;
  if (statements.length) {
    const results = await db.batch(statements);
    created = results.reduce((sum, result) => sum + (result.meta.changes ?? 0), 0);
  }
  const duplicates = rows.length - skipped - created;
  await db
    .prepare("UPDATE prospect_imports SET total = total + ?, created = created + ?, duplicates = duplicates + ? WHERE id = ?")
    .bind(rows.length, created, duplicates, importId)
    .run();
  return { created, duplicates, skipped };
}

export async function logProspectEvent(db: Db, prospectId: number, kind: string, body: string) {
  await db.prepare("INSERT INTO prospect_events (prospect_id, kind, body) VALUES (?, ?, ?)").bind(prospectId, kind, body).run();
}

/**
 * Registra un contacto (WhatsApp o email) y programa el siguiente seguimiento:
 * 1.º contacto → a los 3 días; 2.º → a los 7 del primero; 3.º → se espera unos días
 * y, si no contesta, el resumen diario lo pasa a «Sin respuesta».
 */
export async function registerContact(db: Db, prospect: Prospect, channel: "whatsapp" | "email") {
  const today = todayInSpain();
  const attempts = prospect.attempts + 1;
  const first = prospect.first_contact_at ?? today;
  const automatic = ["por_contactar", "contactado", "sin_respuesta"].includes(prospect.status);
  let next: string | null = prospect.next_action_date;
  if (automatic) {
    if (attempts === 1) next = addDays(today, FOLLOW_UP_DAYS[0]);
    else if (attempts === 2) {
      const planned = addDays(first, FOLLOW_UP_DAYS[1]);
      next = planned > today ? planned : addDays(today, FOLLOW_UP_DAYS[1] - FOLLOW_UP_DAYS[0]);
    } else next = addDays(today, WAIT_AFTER_LAST_DAYS);
  }
  await db
    .prepare(
      `UPDATE prospects SET attempts = ?, first_contact_at = COALESCE(first_contact_at, ?), last_contact_at = ?,
         status = CASE WHEN status IN ('por_contactar', 'sin_respuesta') THEN 'contactado' ELSE status END,
         next_action_date = ?, updated_at = datetime('now') WHERE id = ?`
    )
    .bind(attempts, today, today, next, prospect.id)
    .run();
  const label = channel === "whatsapp" ? "WhatsApp" : "Email";
  const step = attempts === 1 ? "primer contacto" : attempts === 2 ? "1.er seguimiento" : attempts === 3 ? "2.º seguimiento" : `contacto n.º ${attempts}`;
  await logProspectEvent(db, prospect.id, channel, `${label} enviado (${step})${automatic && next ? ` · próximo seguimiento el ${next.split("-").reverse().join("/")}` : ""}`);
}

/** Tarea diaria: los que agotaron los seguimientos sin contestar pasan a «Sin respuesta». */
export async function closeUnanswered(db: Db) {
  const today = todayInSpain();
  const { results } = await db
    .prepare("SELECT id FROM prospects WHERE status = 'contactado' AND attempts >= 3 AND next_action_date < ?")
    .bind(today)
    .all<{ id: number }>();
  if (!results.length) return 0;
  await db.batch([
    ...results.map((row) => db.prepare("UPDATE prospects SET status = 'sin_respuesta', next_action_date = NULL, updated_at = datetime('now') WHERE id = ?").bind(row.id)),
    ...results.map((row) => db.prepare("INSERT INTO prospect_events (prospect_id, kind, body) VALUES (?, 'sistema', 'Sin respuesta tras 2 seguimientos')").bind(row.id)),
  ]);
  return results.length;
}

export const PROSPECT_VIEWS = [
  { id: "hoy", label: "Para hoy" },
  { id: "por_contactar", label: "Por contactar" },
  { id: "contactado", label: "Contactados" },
  { id: "respondio", label: "Respondieron" },
  { id: "interesado", label: "Interesados" },
  { id: "sin_respuesta", label: "Sin respuesta" },
  { id: "descartado", label: "Descartados" },
  { id: "todos", label: "Todos" },
] as const;

export type ProspectView = (typeof PROSPECT_VIEWS)[number]["id"];
export const PAGE_SIZE = 50;

export async function listProspects(options: { view: ProspectView; q?: string; sector?: string; page?: number }) {
  const db = await getDb();
  const today = todayInSpain();
  const where: string[] = [];
  const binds: (string | number)[] = [];
  if (options.view === "hoy") {
    where.push("next_action_date IS NOT NULL AND next_action_date <= ? AND status NOT IN ('descartado', 'interesado')");
    binds.push(today);
  } else if (options.view !== "todos") {
    where.push("status = ?");
    binds.push(options.view);
  }
  if (options.q) {
    where.push("(name LIKE ? ESCAPE '\\' OR city LIKE ? ESCAPE '\\' OR category LIKE ? ESCAPE '\\' OR contact_name LIKE ? ESCAPE '\\')");
    const like = `%${options.q.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
    binds.push(like, like, like, like);
  }
  if (options.sector) {
    where.push(options.sector === "sin" ? "sector IS NULL" : "sector = ?");
    if (options.sector !== "sin") binds.push(options.sector);
  }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const order =
    options.view === "hoy" || options.view === "contactado"
      ? "next_action_date, COALESCE(score_manual, score) DESC"
      : options.view === "por_contactar" || options.view === "todos"
        ? "COALESCE(score_manual, score) DESC, name"
        : "updated_at DESC";
  const page = Math.max(1, options.page ?? 1);
  const [rows, total] = await db.batch<Record<string, unknown>>([
    db.prepare(`SELECT * FROM prospects ${clause} ORDER BY ${order} LIMIT ? OFFSET ?`).bind(...binds, PAGE_SIZE, (page - 1) * PAGE_SIZE),
    db.prepare(`SELECT COUNT(*) AS total FROM prospects ${clause}`).bind(...binds),
  ]);
  return { rows: rows.results as unknown as Prospect[], total: Number((total.results[0] as { total: number }).total), page };
}

export async function getProspectCounts() {
  const db = await getDb();
  const today = todayInSpain();
  const { results } = await db.prepare("SELECT status, COUNT(*) AS total FROM prospects GROUP BY status").all<{ status: string; total: number }>();
  const due = await db
    .prepare("SELECT COUNT(*) AS total FROM prospects WHERE next_action_date IS NOT NULL AND next_action_date <= ? AND status NOT IN ('descartado', 'interesado')")
    .bind(today)
    .first<{ total: number }>();
  const week = await db
    .prepare("SELECT COUNT(DISTINCT prospect_id) AS total FROM prospect_events WHERE kind IN ('whatsapp', 'email') AND created_at >= datetime('now', '-7 days')")
    .first<{ total: number }>();
  const counts: Record<string, number> = { hoy: due?.total ?? 0, todos: 0 };
  for (const row of results) {
    counts[row.status] = row.total;
    counts.todos += row.total;
  }
  return { counts, contactedWeek: week?.total ?? 0 };
}

export async function getProspect(id: number) {
  const db = await getDb();
  return db.prepare("SELECT * FROM prospects WHERE id = ?").bind(id).first<Prospect>();
}

export async function getProspectEvents(id: number) {
  const db = await getDb();
  const { results } = await db
    .prepare("SELECT id, kind, body, created_at FROM prospect_events WHERE prospect_id = ? ORDER BY created_at DESC, id DESC")
    .bind(id)
    .all<{ id: number; kind: string; body: string; created_at: string }>();
  return results;
}

export async function getProspectTemplates(): Promise<ProspectTemplates> {
  return { ...DEFAULT_TEMPLATES, ...(await readSetting<Partial<ProspectTemplates>>("prospect_templates", DEFAULT_TEMPLATES)) };
}

export async function listImports() {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT i.*, (SELECT COUNT(*) FROM prospects p WHERE p.import_id = i.id AND p.status = 'por_contactar' AND p.attempts = 0) AS untouched
       FROM prospect_imports i ORDER BY i.created_at DESC LIMIT 20`
    )
    .all<{ id: number; filename: string | null; total: number; created: number; duplicates: number; created_at: string; untouched: number }>();
  return results;
}
