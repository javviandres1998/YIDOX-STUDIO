import "server-only";
import { getDb } from "@/lib/db";
import { pricingPlans } from "@/data/pricing";
import { OPEN_STATUSES } from "@/data/crm";

type Db = Awaited<ReturnType<typeof getDb>>;

/* ------------------------------------------------------------------ Tipos */

export type Client = {
  id: number;
  name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  sector: string | null;
  city: string | null;
  website: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Opportunity = {
  id: number;
  client_id: number;
  client_name: string;
  contact_name: string | null;
  title: string | null;
  interest: string | null;
  message: string | null;
  source: string;
  /** Idioma de la web en que llegó (es, ca o en). */
  lang: string;
  /** De dónde llegó a la web (Google, LinkedIn…) y campaña (p. ej. post-12). */
  visit_source?: string | null;
  visit_campaign?: string | null;
  status: string;
  value_once: number;
  value_monthly: number;
  expected_close: string | null;
  lost_reason: string | null;
  stage_changed_at: string | null;
  position: number;
  created_at: string;
  updated_at: string;
};

export type Activity = {
  id: number;
  lead_id: number | null;
  kind: string;
  body: string;
  author: string | null;
  created_at: string;
  lead_title: string | null;
};

const OPPORTUNITY_SELECT = `
  SELECT l.id, l.client_id, c.name AS client_name, c.contact_name, l.title, l.interest, l.message, l.source, l.lang, l.visit_source, l.visit_campaign, l.status,
         l.value_once, l.value_monthly, l.expected_close, l.lost_reason, l.stage_changed_at, l.position, l.created_at, l.updated_at
  FROM leads l JOIN clients c ON c.id = l.client_id`;

/* ------------------------------------------------------------ Escritura */

/** Busca el cliente por email; si no existe, lo crea. Devuelve su id. */
export async function findOrCreateClient(
  db: Db,
  input: { name: string; company?: string | null; email?: string | null; phone?: string | null }
): Promise<number> {
  const email = input.email?.trim() || null;
  if (email) {
    const existing = await db.prepare("SELECT id FROM clients WHERE email = ? ORDER BY id LIMIT 1").bind(email).first<{ id: number }>();
    if (existing) {
      // Completa lo que faltaba, sin pisar lo que ya tenías.
      await db
        .prepare(
          "UPDATE clients SET phone = COALESCE(phone, ?), contact_name = COALESCE(contact_name, ?), updated_at = datetime('now') WHERE id = ?"
        )
        .bind(input.phone || null, input.name || null, existing.id)
        .run();
      return existing.id;
    }
  }
  const result = await db
    .prepare("INSERT INTO clients (name, contact_name, email, phone) VALUES (?, ?, ?, ?)")
    .bind(input.company?.trim() || input.name, input.name || null, email, input.phone || null)
    .run();
  return Number(result.meta.last_row_id);
}

/** Valor estimado de partida según el pack que marcó en el formulario. */
export function estimateFromInterest(interest: string | null | undefined) {
  const plan = pricingPlans.find((item) => item.id === interest);
  return plan ? { once: plan.priceFrom, monthly: plan.monthly, title: plan.name } : { once: 0, monthly: 0, title: null };
}

export async function createOpportunity(
  db: Db,
  input: {
    clientId: number;
    title?: string | null;
    interest?: string | null;
    message?: string | null;
    source: string;
    valueOnce?: number;
    valueMonthly?: number;
    author?: string | null;
    /** Idioma de la web desde el que llegó (es, ca, en). */
    lang?: string;
  }
): Promise<number> {
  const estimate = estimateFromInterest(input.interest);
  const result = await db
    .prepare(
      `INSERT INTO leads (client_id, name, email, company, phone, title, interest, message, source, value_once, value_monthly, lang, stage_changed_at, position)
       SELECT c.id, COALESCE(c.contact_name, c.name), COALESCE(c.email, ''), c.name, c.phone, ?, ?, ?, ?, ?, ?, ?, datetime('now'),
              (SELECT COALESCE(MIN(position), 0) - 1 FROM leads WHERE status = 'nuevo')
       FROM clients c WHERE c.id = ?`
    )
    .bind(
      input.title?.trim() || estimate.title,
      input.interest || null,
      input.message || null,
      input.source,
      input.valueOnce ?? estimate.once,
      input.valueMonthly ?? estimate.monthly,
      input.lang ?? "es",
      input.clientId
    )
    .run();
  const leadId = Number(result.meta.last_row_id);
  await logActivity(
    db,
    input.clientId,
    leadId,
    "sistema",
    input.source === "web"
      ? "Solicitud recibida desde la web"
      : input.source === "test"
        ? "Solicitud recibida desde el test «¿Qué necesito?» de la web"
      : input.source === "reserva"
        ? "Llamada reservada desde la web"
      : input.source === "chat"
        ? "Contacto dejado en el asistente de la web"
      : input.source === "guia"
        ? "Pasada al embudo desde «Descargas» (pidió la guía gratuita)"
      : input.source === "calculadora"
        ? "Pasada al embudo desde «Descargas» (usó la calculadora)"
      : input.source === "email"
        ? "Solicitud recibida por correo (n8n)"
        : input.author === "n8n"
          ? "Solicitud creada por n8n"
          : "Oportunidad creada",
    input.author ?? null
  );
  return leadId;
}

export async function logActivity(db: Db, clientId: number, leadId: number | null, kind: string, body: string, author: string | null = null) {
  await db
    .prepare("INSERT INTO activities (client_id, lead_id, kind, body, author) VALUES (?, ?, ?, ?, ?)")
    .bind(clientId, leadId, kind, body, author)
    .run();
}

/* -------------------------------------------------------------- Lectura */

/** Todo lo abierto, más lo cerrado en los últimos 30 días. */
export async function getPipeline(): Promise<Opportunity[]> {
  const db = await getDb();
  const open = OPEN_STATUSES.map(() => "?").join(", ");
  const { results } = await db
    .prepare(
      `${OPPORTUNITY_SELECT}
       WHERE l.status IN (${open}) OR COALESCE(l.stage_changed_at, l.updated_at) >= datetime('now', '-30 days')
       ORDER BY l.position, l.id DESC`
    )
    .bind(...OPEN_STATUSES)
    .all<Opportunity>();
  return results;
}

export async function getOpportunity(id: number): Promise<Opportunity | null> {
  const db = await getDb();
  return db.prepare(`${OPPORTUNITY_SELECT} WHERE l.id = ?`).bind(id).first<Opportunity>();
}

export type ClientRow = Client & {
  open_count: number;
  open_value: number;
  won_value: number;
  won_monthly: number;
  last_activity: string | null;
};

export async function listClients(search: string, filter: "todos" | "clientes" | "potenciales"): Promise<ClientRow[]> {
  const db = await getDb();
  const conditions: string[] = [];
  const params: string[] = [];
  if (search) {
    conditions.push("(c.name LIKE ? OR c.contact_name LIKE ? OR c.email LIKE ? OR c.phone LIKE ? OR c.city LIKE ?)");
    params.push(...Array(5).fill(`%${search}%`));
  }
  if (filter === "clientes") conditions.push("EXISTS (SELECT 1 FROM leads w WHERE w.client_id = c.id AND w.status = 'ganado')");
  if (filter === "potenciales") conditions.push("NOT EXISTS (SELECT 1 FROM leads w WHERE w.client_id = c.id AND w.status = 'ganado')");
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const open = OPEN_STATUSES.map((status) => `'${status}'`).join(", ");
  const { results } = await db
    .prepare(
      `SELECT c.*,
         (SELECT COUNT(*) FROM leads l WHERE l.client_id = c.id AND l.status IN (${open})) AS open_count,
         (SELECT COALESCE(SUM(value_once), 0) FROM leads l WHERE l.client_id = c.id AND l.status IN (${open})) AS open_value,
         (SELECT COALESCE(SUM(value_once), 0) FROM leads l WHERE l.client_id = c.id AND l.status = 'ganado') AS won_value,
         (SELECT COALESCE(SUM(value_monthly), 0) FROM leads l WHERE l.client_id = c.id AND l.status = 'ganado') AS won_monthly,
         (SELECT MAX(created_at) FROM activities a WHERE a.client_id = c.id) AS last_activity
       FROM clients c ${where}
       ORDER BY COALESCE((SELECT MAX(created_at) FROM activities a WHERE a.client_id = c.id), c.updated_at) DESC
       LIMIT 300`
    )
    .bind(...params)
    .all<ClientRow>();
  return results;
}

export async function getClient(id: number): Promise<Client | null> {
  const db = await getDb();
  return db.prepare("SELECT * FROM clients WHERE id = ?").bind(id).first<Client>();
}

export async function getClientOpportunities(clientId: number): Promise<Opportunity[]> {
  const db = await getDb();
  const { results } = await db.prepare(`${OPPORTUNITY_SELECT} WHERE l.client_id = ? ORDER BY l.created_at DESC`).bind(clientId).all<Opportunity>();
  return results;
}

export async function getActivities(clientId: number, leadId?: number): Promise<Activity[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT a.id, a.lead_id, a.kind, a.body, a.author, a.created_at, COALESCE(l.title, 'Oportunidad #' || l.id) AS lead_title
       FROM activities a LEFT JOIN leads l ON l.id = a.lead_id
       WHERE a.client_id = ? ${leadId ? "AND a.lead_id = ?" : ""}
       ORDER BY a.created_at DESC, a.id DESC LIMIT 200`
    )
    .bind(...(leadId ? [clientId, leadId] : [clientId]))
    .all<Activity>();
  return results;
}

/** Lista corta de clientes para desplegables (presupuestos, nueva oportunidad). */
export async function getClientOptions(): Promise<{ id: number; name: string; contact_name: string | null }[]> {
  const db = await getDb();
  const { results } = await db
    .prepare("SELECT id, name, contact_name FROM clients ORDER BY name COLLATE NOCASE LIMIT 500")
    .all<{ id: number; name: string; contact_name: string | null }>();
  return results;
}
