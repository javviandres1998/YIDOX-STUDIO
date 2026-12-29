import "server-only";
import { getDb } from "@/lib/db";
import { logActivity } from "@/lib/sales-db";
import { todayInSpain } from "@/lib/seasons";
import { formatMoney } from "@/lib/quote";
import { pricingPlans } from "@/data/pricing";
import { PROJECT_TEMPLATES, addDays, addMonths } from "@/data/gestion";

type Db = Awaited<ReturnType<typeof getDb>>;

/* ------------------------------------------------------------------ Tipos */

export type Project = {
  id: number;
  client_id: number;
  client_name: string;
  lead_id: number | null;
  name: string;
  phase: string;
  start_date: string;
  due_date: string | null;
  delivered_at: string | null;
  notes: string | null;
  tasks_total: number;
  tasks_done: number;
  updated_at: string;
};

export type Task = { id: number; title: string; done: number; sort: number };

export type Subscription = {
  id: number;
  client_id: number;
  client_name: string;
  lead_id: number | null;
  project_id: number | null;
  project_name: string | null;
  name: string;
  amount: number;
  status: string;
  start_date: string | null;
  renewal_date: string | null;
  notes: string | null;
};

export type Payment = {
  id: number;
  client_id: number;
  client_name: string;
  project_id: number | null;
  subscription_id: number | null;
  period: string | null;
  kind: string;
  concept: string;
  amount: number;
  due_date: string;
  status: string;
  paid_at: string | null;
  method: string | null;
  invoice_number: string | null;
  file_id: number | null;
  file_name: string | null;
};

export type StoredFile = { id: number; name: string; kind: string; size: number; created_at: string; payment_id: number | null };

const PROJECT_SELECT = `
  SELECT p.*, c.name AS client_name,
    (SELECT COUNT(*) FROM project_tasks t WHERE t.project_id = p.id) AS tasks_total,
    (SELECT COUNT(*) FROM project_tasks t WHERE t.project_id = p.id AND t.done = 1) AS tasks_done
  FROM projects p JOIN clients c ON c.id = p.client_id`;

const SUBSCRIPTION_SELECT = `
  SELECT s.*, c.name AS client_name, p.name AS project_name
  FROM subscriptions s JOIN clients c ON c.id = s.client_id LEFT JOIN projects p ON p.id = s.project_id`;

const PAYMENT_SELECT = `
  SELECT pay.*, c.name AS client_name,
    (SELECT f.id FROM files f WHERE f.payment_id = pay.id ORDER BY f.id DESC LIMIT 1) AS file_id,
    (SELECT f.name FROM files f WHERE f.payment_id = pay.id ORDER BY f.id DESC LIMIT 1) AS file_name
  FROM payments pay JOIN clients c ON c.id = pay.client_id`;

/* ------------------------------------------------------------ Automático */

/** Qué pack se ha vendido, según lo que marcó en la web o el título de la venta. */
function packOf(interest: string | null, title: string | null) {
  if (interest && PROJECT_TEMPLATES[interest]) return interest;
  const plan = pricingPlans.find((item) => title && title.toLowerCase().includes(item.name.toLowerCase()));
  return plan?.id ?? "otro";
}

/** Crea el proyecto con sus tareas. Devuelve su id. */
export async function createProject(
  db: Db,
  input: { clientId: number; leadId?: number | null; name: string; pack?: string; dueDate?: string | null }
): Promise<number> {
  const template = PROJECT_TEMPLATES[input.pack ?? "otro"] ?? PROJECT_TEMPLATES.otro!;
  const today = todayInSpain();
  const result = await db
    .prepare("INSERT INTO projects (client_id, lead_id, name, start_date, due_date) VALUES (?, ?, ?, ?, ?)")
    .bind(input.clientId, input.leadId ?? null, input.name, today, input.dueDate ?? addDays(today, template.days))
    .run();
  const projectId = Number(result.meta.last_row_id);
  await db.batch(
    template.tasks.map((title, index) => db.prepare("INSERT INTO project_tasks (project_id, title, sort) VALUES (?, ?, ?)").bind(projectId, title, index))
  );
  return projectId;
}

/**
 * Venta ganada: proyecto con su lista de tareas, cobros 50 % al firmar y 50 % al entregar,
 * y la cuota mensual (empieza a contar cuando se entregue el proyecto).
 * Si algo ya existía para esta venta, no se duplica.
 */
export async function onOpportunityWon(db: Db, leadId: number, author: string) {
  const lead = await db
    .prepare("SELECT id, client_id, title, interest, value_once, value_monthly FROM leads WHERE id = ?")
    .bind(leadId)
    .first<{ id: number; client_id: number; title: string | null; interest: string | null; value_once: number; value_monthly: number }>();
  if (!lead) return;
  const today = todayInSpain();
  const name = lead.title || "Proyecto";
  const done: string[] = [];

  let project = await db.prepare("SELECT id, due_date FROM projects WHERE lead_id = ?").bind(leadId).first<{ id: number; due_date: string | null }>();
  if (!project) {
    const id = await createProject(db, { clientId: lead.client_id, leadId, name, pack: packOf(lead.interest, lead.title) });
    project = await db.prepare("SELECT id, due_date FROM projects WHERE id = ?").bind(id).first<{ id: number; due_date: string | null }>();
    done.push("proyecto creado");
  }

  if (lead.value_once > 0) {
    const half = Math.round((lead.value_once / 2) * 100) / 100;
    const created = await db.batch([
      db
        .prepare(
          "INSERT OR IGNORE INTO payments (client_id, lead_id, project_id, kind, concept, amount, due_date) VALUES (?, ?, ?, 'senal', ?, ?, ?)"
        )
        .bind(lead.client_id, leadId, project?.id ?? null, `${name}: 50 % al firmar`, half, today),
      db
        .prepare(
          "INSERT OR IGNORE INTO payments (client_id, lead_id, project_id, kind, concept, amount, due_date) VALUES (?, ?, ?, 'entrega', ?, ?, ?)"
        )
        .bind(lead.client_id, leadId, project?.id ?? null, `${name}: 50 % a la entrega`, Math.round((lead.value_once - half) * 100) / 100, project?.due_date ?? today),
    ]);
    if (created.some((result) => result.meta.changes > 0)) done.push(`cobros de ${formatMoney(half)} + ${formatMoney(lead.value_once - half)}`);
  }

  if (lead.value_monthly > 0) {
    const created = await db
      .prepare("INSERT OR IGNORE INTO subscriptions (client_id, lead_id, project_id, name, amount) VALUES (?, ?, ?, ?, ?)")
      .bind(lead.client_id, leadId, project?.id ?? null, `Mantenimiento ${name}`, lead.value_monthly)
      .run();
    if (created.meta.changes > 0) done.push(`cuota de ${formatMoney(lead.value_monthly)}/mes (empieza al entregar)`);
  }

  if (done.length) await logActivity(db, lead.client_id, leadId, "sistema", `Venta ganada: ${done.join(", ")}`, author);
}

/** Proyecto entregado: arranca la cuota (12 meses desde hoy) y el 50 % final vence hoy. */
export async function onProjectDelivered(db: Db, projectId: number, author: string) {
  const project = await db.prepare("SELECT id, client_id, lead_id, name FROM projects WHERE id = ?").bind(projectId).first<{
    id: number;
    client_id: number;
    lead_id: number | null;
    name: string;
  }>();
  if (!project) return;
  const today = todayInSpain();
  await db.batch([
    db.prepare("UPDATE projects SET delivered_at = ?, updated_at = datetime('now') WHERE id = ?").bind(today, projectId),
    db
      .prepare("UPDATE payments SET due_date = ?, updated_at = datetime('now') WHERE project_id = ? AND kind = 'entrega' AND status = 'pendiente'")
      .bind(today, projectId),
    db
      .prepare(
        "UPDATE subscriptions SET status = 'activa', start_date = ?, renewal_date = ?, updated_at = datetime('now') WHERE project_id = ? AND status = 'pendiente'"
      )
      .bind(today, addMonths(today, 12), projectId),
  ]);
  await logActivity(db, project.client_id, project.lead_id, "sistema", `Proyecto entregado: ${project.name}. La cuota empieza a contar hoy.`, author);
  await ensureSubscriptionPayments(db);
}

/** Crea los cobros mensuales que falten de cada cuota activa, hasta el mes actual. */
export async function ensureSubscriptionPayments(db: Db) {
  const today = todayInSpain();
  const { results } = await db
    .prepare("SELECT id, client_id, lead_id, project_id, name, amount, start_date FROM subscriptions WHERE status = 'activa' AND start_date IS NOT NULL AND amount > 0")
    .all<{ id: number; client_id: number; lead_id: number | null; project_id: number | null; name: string; amount: number; start_date: string }>();
  const inserts = [];
  for (const sub of results) {
    for (let month = 0, due = sub.start_date; due <= today && month < 120; month += 1, due = addMonths(sub.start_date, month)) {
      inserts.push(
        db
          .prepare(
            "INSERT OR IGNORE INTO payments (client_id, lead_id, project_id, subscription_id, period, kind, concept, amount, due_date) VALUES (?, ?, ?, ?, ?, 'cuota', ?, ?, ?)"
          )
          .bind(sub.client_id, sub.lead_id, sub.project_id, sub.id, due.slice(0, 7), `${sub.name} · ${monthLabel(due)}`, sub.amount, due)
      );
    }
  }
  if (inserts.length) await db.batch(inserts);
}

function monthLabel(date: string) {
  return new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
}

/* -------------------------------------------------------------- Lectura */

export async function listProjects(includeDelivered: boolean): Promise<Project[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `${PROJECT_SELECT} WHERE p.phase <> 'entregado' ${includeDelivered ? "OR p.delivered_at >= date('now', '-60 days') OR p.updated_at >= datetime('now', '-60 days')" : ""}
       ORDER BY CASE p.phase WHEN 'entregado' THEN 1 ELSE 0 END, COALESCE(p.due_date, '9999') , p.id`
    )
    .all<Project>();
  return results;
}

export async function getProject(id: number): Promise<Project | null> {
  const db = await getDb();
  return db.prepare(`${PROJECT_SELECT} WHERE p.id = ?`).bind(id).first<Project>();
}

export async function getProjectTasks(projectId: number): Promise<Task[]> {
  const db = await getDb();
  const { results } = await db.prepare("SELECT id, title, done, sort FROM project_tasks WHERE project_id = ? ORDER BY sort, id").bind(projectId).all<Task>();
  return results;
}

export async function getClientProjects(clientId: number): Promise<Project[]> {
  const db = await getDb();
  const { results } = await db.prepare(`${PROJECT_SELECT} WHERE p.client_id = ? ORDER BY p.created_at DESC`).bind(clientId).all<Project>();
  return results;
}

export async function listSubscriptions(): Promise<Subscription[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `${SUBSCRIPTION_SELECT}
       ORDER BY CASE s.status WHEN 'activa' THEN 0 WHEN 'pendiente' THEN 1 WHEN 'pausada' THEN 2 ELSE 3 END, COALESCE(s.renewal_date, '9999'), c.name`
    )
    .all<Subscription>();
  return results;
}

export async function getSubscriptionsFor(field: "client_id" | "project_id", id: number): Promise<Subscription[]> {
  const db = await getDb();
  const { results } = await db.prepare(`${SUBSCRIPTION_SELECT} WHERE s.${field} = ? ORDER BY s.created_at DESC`).bind(id).all<Subscription>();
  return results;
}

export async function listPayments(view: "pendientes" | "vencidos" | "cobrados" | "todos"): Promise<Payment[]> {
  const db = await getDb();
  const today = todayInSpain();
  const where =
    view === "pendientes"
      ? "WHERE pay.status = 'pendiente'"
      : view === "vencidos"
        ? "WHERE pay.status = 'pendiente' AND pay.due_date < ?"
        : view === "cobrados"
          ? "WHERE pay.status = 'cobrado'"
          : "";
  const order = view === "cobrados" ? "pay.paid_at DESC, pay.id DESC" : "pay.due_date, pay.id";
  const statement = db.prepare(`${PAYMENT_SELECT} ${where} ORDER BY ${order} LIMIT 500`);
  const { results } = await (view === "vencidos" ? statement.bind(today) : statement).all<Payment>();
  return results;
}

export async function getPaymentsFor(field: "client_id" | "project_id", id: number): Promise<Payment[]> {
  const db = await getDb();
  const { results } = await db.prepare(`${PAYMENT_SELECT} WHERE pay.${field} = ? ORDER BY pay.due_date DESC, pay.id DESC`).bind(id).all<Payment>();
  return results;
}

export async function getMoneySummary() {
  const db = await getDb();
  const today = todayInSpain();
  return db
    .prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN status = 'pendiente' THEN amount END), 0) AS pending,
         COALESCE(SUM(CASE WHEN status = 'pendiente' AND due_date < ? THEN amount END), 0) AS overdue,
         SUM(status = 'pendiente' AND due_date < ?) AS overdue_count,
         COALESCE(SUM(CASE WHEN status = 'pendiente' AND due_date BETWEEN ? AND ? THEN amount END), 0) AS next30,
         COALESCE(SUM(CASE WHEN status = 'cobrado' AND paid_at >= ? THEN amount END), 0) AS paid_month
       FROM payments`
    )
    .bind(today, today, today, addDays(today, 30), `${today.slice(0, 7)}-01`)
    .first<{ pending: number; overdue: number; overdue_count: number | null; next30: number; paid_month: number }>();
}

/** Ingresos fijos al mes (cuotas activas) y renovaciones en los próximos 30 días. */
export async function getRecurringSummary() {
  const db = await getDb();
  const today = todayInSpain();
  return db
    .prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN status = 'activa' THEN amount END), 0) AS mrr,
         SUM(status = 'activa') AS active,
         COALESCE(SUM(CASE WHEN status = 'pendiente' THEN amount END), 0) AS upcoming,
         SUM(status = 'activa' AND renewal_date <= ?) AS renewals
       FROM subscriptions`
    )
    .bind(addDays(today, 30))
    .first<{ mrr: number; active: number | null; upcoming: number; renewals: number | null }>();
}

export async function getClientFiles(clientId: number): Promise<StoredFile[]> {
  const db = await getDb();
  const { results } = await db
    .prepare("SELECT id, name, kind, size, created_at, payment_id FROM files WHERE client_id = ? ORDER BY created_at DESC")
    .bind(clientId)
    .all<StoredFile>();
  return results;
}
