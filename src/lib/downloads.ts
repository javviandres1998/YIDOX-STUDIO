import "server-only";
import { getDb } from "@/lib/db";

export type Download = {
  id: number;
  guide: string;
  name: string;
  email: string;
  company: string | null;
  marketing: number;
  marketing_at: string | null;
  unsubscribed_at: string | null;
  token: string;
  requests: number;
  downloads: number;
  first_download_at: string | null;
  lead_id: number | null;
  /** Calculadora: números y resultado (JSON). */
  details?: string | null;
  /** Idioma de la web en que la pidió (es, ca o en). */
  lang: string;
  visit_source?: string | null;
  visit_campaign?: string | null;
  created_at: string;
  updated_at: string;
};

function newToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/**
 * Guarda (o actualiza) a quien pide una guía y devuelve su enlace personal.
 * Si vuelve a pedirla sin marcar la casilla, se respeta el permiso que ya tenía;
 * si la marca, se registra de nuevo el permiso (aunque antes se diera de baja).
 */
export async function saveGuideRequest(input: {
  guide: string;
  name: string;
  email: string;
  company: string | null;
  marketing: boolean;
  lang?: string;
  /** Solo la calculadora: sus números y el resultado (JSON). */
  details?: string | null;
}) {
  const db = await getDb();
  const email = input.email.trim().toLowerCase();
  const existing = await db
    .prepare("SELECT id, token, marketing, unsubscribed_at FROM downloads WHERE guide = ? AND email = ?")
    .bind(input.guide, email)
    .first<{ id: number; token: string; marketing: number; unsubscribed_at: string | null }>();

  if (existing) {
    await db
      .prepare(
        `UPDATE downloads SET name = ?, company = COALESCE(?, company), lang = ?, details = COALESCE(?, details), requests = requests + 1, updated_at = datetime('now'),
           marketing = CASE WHEN ? = 1 THEN 1 ELSE marketing END,
           marketing_at = CASE WHEN ? = 1 THEN datetime('now') ELSE marketing_at END,
           unsubscribed_at = CASE WHEN ? = 1 THEN NULL ELSE unsubscribed_at END
         WHERE id = ?`
      )
      .bind(input.name, input.company, input.lang ?? "es", input.details ?? null, input.marketing ? 1 : 0, input.marketing ? 1 : 0, input.marketing ? 1 : 0, existing.id)
      .run();
    const subscribed = input.marketing || (existing.marketing === 1 && !existing.unsubscribed_at);
    return { id: existing.id, token: existing.token, subscribed, isNew: false };
  }

  const token = newToken();
  const result = await db
    .prepare(
      `INSERT INTO downloads (guide, name, email, company, marketing, marketing_at, token, lang, details)
       VALUES (?, ?, ?, ?, ?, CASE WHEN ? = 1 THEN datetime('now') END, ?, ?, ?)`
    )
    .bind(input.guide, input.name, email, input.company, input.marketing ? 1 : 0, input.marketing ? 1 : 0, token, input.lang ?? "es", input.details ?? null)
    .run();
  return { id: Number(result.meta.last_row_id), token, subscribed: input.marketing, isNew: true };
}

export async function getDownloadByToken(token: string) {
  if (!token || token.length > 64) return null;
  const db = await getDb();
  return db.prepare("SELECT * FROM downloads WHERE token = ?").bind(token).first<Download>();
}

export async function markDownloaded(id: number) {
  const db = await getDb();
  await db
    .prepare("UPDATE downloads SET downloads = downloads + 1, first_download_at = COALESCE(first_download_at, datetime('now')) WHERE id = ?")
    .bind(id)
    .run();
}

export async function unsubscribe(token: string) {
  const db = await getDb();
  const result = await db
    .prepare("UPDATE downloads SET marketing = 0, unsubscribed_at = COALESCE(unsubscribed_at, datetime('now')), updated_at = datetime('now') WHERE token = ?")
    .bind(token)
    .run();
  return result.meta.changes > 0;
}

export async function listDownloads() {
  const db = await getDb();
  const { results } = await db.prepare("SELECT * FROM downloads ORDER BY created_at DESC, id DESC LIMIT 1000").all<Download>();
  return results;
}

export async function countRecentDownloads(days = 7) {
  const db = await getDb();
  const row = await db
    .prepare("SELECT COUNT(*) AS total FROM downloads WHERE created_at >= datetime('now', ?)")
    .bind(`-${days} days`)
    .first<{ total: number }>();
  return row?.total ?? 0;
}
