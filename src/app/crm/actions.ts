"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  changePassword,
  endSession,
  loginWithPassword,
  normalizeEmail,
  requestLoginCode,
  requireUser,
  setPasswordWithCode,
} from "@/lib/auth";
import { getDb, getEnv } from "@/lib/db";
import { getHomeSections, getOffer, writeSetting } from "@/lib/site-state";
import { displayToMd } from "@/lib/seasons";
import { ACTIVITY_KINDS, LEAD_STATUSES, QUOTE_STATUSES, leadStatus, quoteStatus } from "@/data/crm";
import { createOpportunity, findOrCreateClient, logActivity } from "@/lib/sales-db";
import { createProject, ensureSubscriptionPayments, onOpportunityWon, onProjectDelivered } from "@/lib/gestion-db";
import { PAYMENT_KINDS, PROJECT_PHASES, addMonths, projectPhase } from "@/data/gestion";
import { todayInSpain } from "@/lib/seasons";
import { computeTotals } from "@/lib/quote";
import { HOME_SECTIONS } from "@/data/home-sections";
import { ACCESS_KINDS, type AccessKind } from "@/data/accesos";
import { decryptSecret, encryptSecret } from "@/lib/vault";
import { notify } from "@/lib/push";
import { createReviewRequest, getReviewRequest, getReviewSettings, reviewLink } from "@/lib/reviews";
import { sendReviewRequestEmail } from "@/lib/email";
import { getProspect, importProspects, logProspectEvent, registerContact } from "@/lib/prospects-db";
import { DEFAULT_TEMPLATES, PROSPECT_STATUSES, prospectStatus, scoreProspect } from "@/data/prospeccion";

/* ----------------------------------------------------------------- Acceso */

export type LoginState = {
  /** login = email y contraseña · setup-email / setup-code = crear cuenta o recuperar contraseña */
  mode: "login" | "setup-email" | "setup-code";
  email: string;
  error?: string;
  info?: string;
};

export async function loginAction(state: LoginState, formData: FormData): Promise<LoginState> {
  const intent = String(formData.get("intent") ?? "");
  const email = normalizeEmail(String(formData.get("email") ?? state.email ?? ""));
  const password = String(formData.get("password") ?? "");

  if (intent === "login") {
    const result = await loginWithPassword(email, password);
    if (!result.ok) return { mode: "login", email, error: result.error };
    redirect("/crm");
  }

  if (intent === "setup") return { mode: "setup-email", email };
  if (intent === "back") return { mode: "login", email };

  if (intent === "send-code") {
    try {
      const result = await requestLoginCode(email);
      if (!result.ok) return { mode: "setup-email", email, error: result.error };
    } catch (error) {
      console.error("[crm/login] No se pudo enviar el código:", error);
      return { mode: "setup-email", email, error: "No hemos podido enviar el código. Inténtalo de nuevo." };
    }
    return { mode: "setup-code", email, info: `Si ${email} tiene acceso, te hemos enviado un código de 6 cifras. Solo hace falta esta vez.` };
  }

  if (intent === "set-password") {
    if (password !== String(formData.get("confirm") ?? "")) {
      return { mode: "setup-code", email, error: "Las dos contraseñas no coinciden." };
    }
    const result = await setPasswordWithCode(email, String(formData.get("code") ?? ""), password);
    if (!result.ok) return { mode: "setup-code", email, error: result.error };
    redirect("/crm");
  }

  return state;
}

export type PasswordState = { error?: string; saved?: boolean };

export async function changePasswordAction(_state: PasswordState, formData: FormData): Promise<PasswordState> {
  const user = await requireUser();
  const next = String(formData.get("next") ?? "");
  if (next !== String(formData.get("confirm") ?? "")) return { error: "Las dos contraseñas nuevas no coinciden." };
  const result = await changePassword(user.email, String(formData.get("current") ?? ""), next);
  return result.ok ? { saved: true } : { error: result.error };
}

export async function logoutAction() {
  await endSession();
  redirect("/crm/login");
}

/* ------------------------------------------------------------- Utilidades */

const text = (formData: FormData, key: string, max = 5000) => String(formData.get(key) ?? "").trim().slice(0, max);
const id = (formData: FormData, key = "id") => {
  const value = Number(formData.get(key));
  if (!Number.isInteger(value) || value <= 0) throw new Error(`Identificador no válido: ${key}`);
  return value;
};

const money = (formData: FormData, key: string) =>
  Math.min(10_000_000, Math.max(0, Number(String(formData.get(key) ?? "0").replace(",", ".")) || 0));
const optionalDate = (formData: FormData, key: string) => {
  const value = text(formData, key, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
};

/** Cambia la fase de una oportunidad y lo apunta en el historial del cliente. */
async function changeStage(db: Awaited<ReturnType<typeof getDb>>, leadId: number, status: string, author: string, lostReason?: string) {
  if (!LEAD_STATUSES.some((item) => item.id === status)) return;
  const lead = await db.prepare("SELECT client_id, status FROM leads WHERE id = ?").bind(leadId).first<{ client_id: number; status: string }>();
  if (!lead || lead.status === status) return;
  await db
    .prepare(
      "UPDATE leads SET status = ?, lost_reason = ?, stage_changed_at = datetime('now'), updated_at = datetime('now') WHERE id = ?"
    )
    .bind(status, status === "perdido" ? lostReason || null : null, leadId)
    .run();
  const body = `Pasa de ${leadStatus(lead.status).label} a ${leadStatus(status).label}${status === "perdido" && lostReason ? `: ${lostReason}` : ""}`;
  await logActivity(db, lead.client_id, leadId, "sistema", body, author);
  // Venta ganada: proyecto, cobros y cuota se crean solos.
  if (status === "ganado") await onOpportunityWon(db, leadId, author);
}

/* --------------------------------------------------------------- Clientes */

function clientFields(formData: FormData) {
  return {
    name: text(formData, "name", 150),
    contactName: text(formData, "contact_name", 100) || null,
    email: text(formData, "email", 200) || null,
    phone: text(formData, "phone", 40) || null,
    sector: text(formData, "sector", 60) || null,
    city: text(formData, "city", 80) || null,
    website: text(formData, "website", 200) || null,
    notes: text(formData, "notes", 3000) || null,
  };
}

export async function createClientAction(formData: FormData) {
  const user = await requireUser();
  const fields = clientFields(formData);
  if (fields.name.length < 2) return;
  const db = await getDb();
  const result = await db
    .prepare("INSERT INTO clients (name, contact_name, email, phone, sector, city, website, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(fields.name, fields.contactName, fields.email, fields.phone, fields.sector, fields.city, fields.website, fields.notes)
    .run();
  const clientId = Number(result.meta.last_row_id);

  // Si apuntas qué necesita, se abre ya la oportunidad en el embudo.
  const need = text(formData, "need", 2000);
  if (need || money(formData, "value_once") > 0) {
    await createOpportunity(db, {
      clientId,
      title: text(formData, "title", 150) || (need ? need.split(/[.\n]/)[0]!.slice(0, 60) : null),
      message: need || null,
      source: text(formData, "source", 40) || "manual",
      valueOnce: money(formData, "value_once"),
      valueMonthly: money(formData, "value_monthly"),
      author: user.email,
    });
  } else {
    await logActivity(db, clientId, null, "sistema", "Cliente creado", user.email);
  }
  redirect(`/crm/clientes/${clientId}`);
}

export async function updateClientAction(formData: FormData) {
  await requireUser();
  const fields = clientFields(formData);
  if (fields.name.length < 2) return;
  const db = await getDb();
  const clientId = id(formData);
  await db
    .prepare(
      "UPDATE clients SET name = ?, contact_name = ?, email = ?, phone = ?, sector = ?, city = ?, website = ?, notes = ?, updated_at = datetime('now') WHERE id = ?"
    )
    .bind(fields.name, fields.contactName, fields.email, fields.phone, fields.sector, fields.city, fields.website, fields.notes, clientId)
    .run();
  revalidatePath("/crm", "layout");
}

export async function deleteClientAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  const clientId = id(formData);
  // Sus archivos se borran también de R2.
  const { results: files } = await db.prepare("SELECT storage_key FROM files WHERE client_id = ?").bind(clientId).all<{ storage_key: string }>();
  if (files.length) await (await getEnv()).FILES.delete(files.map((file) => file.storage_key));
  // Los presupuestos se conservan, solo pierden el enlace con la oportunidad.
  await db.batch([
    db.prepare("DELETE FROM files WHERE client_id = ?").bind(clientId),
    db.prepare("DELETE FROM client_access WHERE client_id = ?").bind(clientId),
    db.prepare("DELETE FROM payments WHERE client_id = ?").bind(clientId),
    db.prepare("DELETE FROM subscriptions WHERE client_id = ?").bind(clientId),
    db.prepare("DELETE FROM projects WHERE client_id = ?").bind(clientId),
    db.prepare("UPDATE quotes SET lead_id = NULL WHERE lead_id IN (SELECT id FROM leads WHERE client_id = ?)").bind(clientId),
    db.prepare("DELETE FROM activities WHERE client_id = ?").bind(clientId),
    db.prepare("DELETE FROM lead_notes WHERE lead_id IN (SELECT id FROM leads WHERE client_id = ?)").bind(clientId),
    db.prepare("DELETE FROM leads WHERE client_id = ?").bind(clientId),
    db.prepare("DELETE FROM clients WHERE id = ?").bind(clientId),
  ]);
  redirect("/crm/clientes");
}

/* ---------------------------------------------------------- Oportunidades */

export async function createOpportunityAction(formData: FormData) {
  const user = await requireUser();
  const db = await getDb();
  const clientId = id(formData, "clientId");
  const leadId = await createOpportunity(db, {
    clientId,
    title: text(formData, "title", 150) || null,
    message: text(formData, "message", 3000) || null,
    source: text(formData, "source", 40) || "manual",
    valueOnce: money(formData, "value_once"),
    valueMonthly: money(formData, "value_monthly"),
    author: user.email,
  });
  const expected = optionalDate(formData, "expected_close");
  if (expected) await db.prepare("UPDATE leads SET expected_close = ? WHERE id = ?").bind(expected, leadId).run();
  redirect(`/crm/embudo/${leadId}`);
}

export async function updateOpportunityAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  await db
    .prepare(
      "UPDATE leads SET title = ?, value_once = ?, value_monthly = ?, expected_close = ?, source = ?, updated_at = datetime('now') WHERE id = ?"
    )
    .bind(
      text(formData, "title", 150) || null,
      money(formData, "value_once"),
      money(formData, "value_monthly"),
      optionalDate(formData, "expected_close"),
      text(formData, "source", 40) || "manual",
      id(formData)
    )
    .run();
  revalidatePath("/crm", "layout");
}

export async function updateLeadStatusAction(formData: FormData) {
  const user = await requireUser();
  const db = await getDb();
  await changeStage(db, id(formData), text(formData, "status", 20), user.email, text(formData, "lost_reason", 200));
  revalidatePath("/crm", "layout");
}

/** Arrastrar en el embudo: nueva fase y nuevo orden de la columna de destino. */
export async function moveLeadAction(input: { id: number; status: string; orderedIds: number[]; lostReason?: string }) {
  const user = await requireUser();
  const parsed = z
    .object({
      id: z.number().int().positive(),
      status: z.string().max(20),
      orderedIds: z.array(z.number().int().positive()).max(500),
      lostReason: z.string().trim().max(200).optional(),
    })
    .safeParse(input);
  if (!parsed.success) return;
  const db = await getDb();
  await changeStage(db, parsed.data.id, parsed.data.status, user.email, parsed.data.lostReason);
  if (parsed.data.orderedIds.length) {
    await db.batch(parsed.data.orderedIds.map((leadId, index) => db.prepare("UPDATE leads SET position = ? WHERE id = ?").bind(index, leadId)));
  }
  revalidatePath("/crm", "layout");
}

export async function deleteLeadAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  const leadId = id(formData);
  const lead = await db.prepare("SELECT client_id FROM leads WHERE id = ?").bind(leadId).first<{ client_id: number }>();
  await db.batch([
    db.prepare("UPDATE quotes SET lead_id = NULL WHERE lead_id = ?").bind(leadId),
    db.prepare("DELETE FROM lead_notes WHERE lead_id = ?").bind(leadId),
    db.prepare("DELETE FROM leads WHERE id = ?").bind(leadId),
  ]);
  redirect(lead ? `/crm/clientes/${lead.client_id}` : "/crm/embudo");
}

/* -------------------------------------------------------------- Proyectos */

export async function createProjectAction(formData: FormData) {
  const user = await requireUser();
  const db = await getDb();
  const clientId = id(formData, "clientId");
  const name = text(formData, "name", 150);
  if (!name) return;
  const pack = text(formData, "pack", 20);
  const projectId = await createProject(db, { clientId, name, pack: pack || "otro", dueDate: optionalDate(formData, "due_date") });
  await logActivity(db, clientId, null, "sistema", `Proyecto creado: ${name}`, user.email);
  redirect(`/crm/proyectos/${projectId}`);
}

export async function setProjectPhaseAction(formData: FormData) {
  const user = await requireUser();
  const phase = text(formData, "phase", 20);
  if (!PROJECT_PHASES.some((item) => item.id === phase)) return;
  const db = await getDb();
  const projectId = id(formData);
  const project = await db.prepare("SELECT client_id, lead_id, phase, name FROM projects WHERE id = ?").bind(projectId).first<{
    client_id: number;
    lead_id: number | null;
    phase: string;
    name: string;
  }>();
  if (!project || project.phase === phase) return;
  await db.prepare("UPDATE projects SET phase = ?, updated_at = datetime('now') WHERE id = ?").bind(phase, projectId).run();
  if (phase === "entregado") {
    await onProjectDelivered(db, projectId, user.email);
  } else {
    if (project.phase === "entregado") await db.prepare("UPDATE projects SET delivered_at = NULL WHERE id = ?").bind(projectId).run();
    await logActivity(db, project.client_id, project.lead_id, "sistema", `${project.name}: pasa a ${projectPhase(phase).label}`, user.email);
  }
  revalidatePath("/crm", "layout");
}

export async function updateProjectAction(formData: FormData) {
  await requireUser();
  const name = text(formData, "name", 150);
  if (!name) return;
  const db = await getDb();
  await db
    .prepare("UPDATE projects SET name = ?, due_date = ?, notes = ?, updated_at = datetime('now') WHERE id = ?")
    .bind(name, optionalDate(formData, "due_date"), text(formData, "notes", 3000) || null, id(formData))
    .run();
  revalidatePath("/crm", "layout");
}

export async function deleteProjectAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  const projectId = id(formData);
  const project = await db.prepare("SELECT client_id FROM projects WHERE id = ?").bind(projectId).first<{ client_id: number }>();
  await db.prepare("DELETE FROM projects WHERE id = ?").bind(projectId).run();
  redirect(project ? `/crm/clientes/${project.client_id}` : "/crm/proyectos");
}

export async function addTaskAction(formData: FormData) {
  await requireUser();
  const title = text(formData, "title", 200);
  if (!title) return;
  const db = await getDb();
  const projectId = id(formData, "projectId");
  await db
    .prepare("INSERT INTO project_tasks (project_id, title, sort) VALUES (?, ?, (SELECT COALESCE(MAX(sort), 0) + 1 FROM project_tasks WHERE project_id = ?))")
    .bind(projectId, title, projectId)
    .run();
  revalidatePath(`/crm/proyectos/${projectId}`);
}

export async function toggleTaskAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  await db
    .prepare("UPDATE project_tasks SET done = 1 - done, done_at = CASE WHEN done = 0 THEN datetime('now') ELSE NULL END WHERE id = ?")
    .bind(id(formData))
    .run();
  revalidatePath("/crm", "layout");
}

export async function deleteTaskAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  await db.prepare("DELETE FROM project_tasks WHERE id = ?").bind(id(formData)).run();
  revalidatePath("/crm", "layout");
}

/* ----------------------------------------------------------------- Cuotas */

export async function createSubscriptionAction(formData: FormData) {
  const user = await requireUser();
  const name = text(formData, "name", 150);
  const amount = money(formData, "amount");
  if (!name || amount <= 0) return;
  const db = await getDb();
  const clientId = id(formData, "clientId");
  const start = optionalDate(formData, "start_date");
  await db
    .prepare("INSERT INTO subscriptions (client_id, name, amount, status, start_date, renewal_date) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(clientId, name, amount, start ? "activa" : "pendiente", start, start ? addMonths(start, 12) : null)
    .run();
  await logActivity(db, clientId, null, "sistema", `Cuota creada: ${name} (${amount} €/mes)`, user.email);
  if (start) await ensureSubscriptionPayments(db);
  revalidatePath("/crm", "layout");
}

/** Activar (con fecha de inicio), pausar, reanudar, cancelar o renovar 12 meses más. */
export async function subscriptionAction(formData: FormData) {
  const user = await requireUser();
  const db = await getDb();
  const subscriptionId = id(formData);
  const op = text(formData, "op", 20);
  const sub = await db
    .prepare("SELECT client_id, lead_id, name, status, start_date, renewal_date FROM subscriptions WHERE id = ?")
    .bind(subscriptionId)
    .first<{ client_id: number; lead_id: number | null; name: string; status: string; start_date: string | null; renewal_date: string | null }>();
  if (!sub) return;
  const today = todayInSpain();
  let note = "";
  if (op === "activar") {
    const start = optionalDate(formData, "start_date") ?? today;
    await db
      .prepare("UPDATE subscriptions SET status = 'activa', start_date = ?, renewal_date = ?, updated_at = datetime('now') WHERE id = ?")
      .bind(start, addMonths(start, 12), subscriptionId)
      .run();
    note = `activada desde el ${start}`;
  } else if (op === "pausar" || op === "reanudar" || op === "cancelar") {
    const status = op === "pausar" ? "pausada" : op === "cancelar" ? "cancelada" : "activa";
    await db.prepare("UPDATE subscriptions SET status = ?, updated_at = datetime('now') WHERE id = ?").bind(status, subscriptionId).run();
    note = op === "pausar" ? "pausada" : op === "cancelar" ? "cancelada" : "reanudada";
  } else if (op === "renovar") {
    const next = addMonths(sub.renewal_date ?? today, 12);
    await db.prepare("UPDATE subscriptions SET renewal_date = ?, status = 'activa', updated_at = datetime('now') WHERE id = ?").bind(next, subscriptionId).run();
    note = `renovada hasta el ${next}`;
  } else if (op === "importe") {
    const amount = money(formData, "amount");
    if (amount <= 0) return;
    await db.prepare("UPDATE subscriptions SET amount = ?, updated_at = datetime('now') WHERE id = ?").bind(amount, subscriptionId).run();
    note = `nuevo importe: ${amount} €/mes`;
  } else if (op === "borrar") {
    await db.prepare("DELETE FROM subscriptions WHERE id = ?").bind(subscriptionId).run();
    note = "borrada";
  } else return;
  await logActivity(db, sub.client_id, sub.lead_id, "sistema", `Cuota «${sub.name}» ${note}`, user.email);
  await ensureSubscriptionPayments(db);
  revalidatePath("/crm", "layout");
}

/* ----------------------------------------------------------------- Cobros */

export async function createPaymentAction(formData: FormData) {
  const user = await requireUser();
  const concept = text(formData, "concept", 200);
  const amount = money(formData, "amount");
  if (!concept || amount <= 0) return;
  const db = await getDb();
  const clientId = id(formData, "clientId");
  const projectValue = Number(formData.get("projectId"));
  const kind = text(formData, "kind", 20);
  await db
    .prepare("INSERT INTO payments (client_id, project_id, kind, concept, amount, due_date) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(
      clientId,
      Number.isInteger(projectValue) && projectValue > 0 ? projectValue : null,
      PAYMENT_KINDS.some((item) => item.id === kind) ? kind : "otro",
      concept,
      amount,
      optionalDate(formData, "due_date") ?? todayInSpain()
    )
    .run();
  await logActivity(db, clientId, null, "sistema", `Cobro previsto: ${concept} (${amount} €)`, user.email);
  revalidatePath("/crm", "layout");
}

export async function markPaymentAction(formData: FormData) {
  const user = await requireUser();
  const db = await getDb();
  const paymentId = id(formData);
  const payment = await db.prepare("SELECT client_id, lead_id, concept, amount FROM payments WHERE id = ?").bind(paymentId).first<{
    client_id: number;
    lead_id: number | null;
    concept: string;
    amount: number;
  }>();
  if (!payment) return;
  if (text(formData, "op", 20) === "deshacer") {
    await db.prepare("UPDATE payments SET status = 'pendiente', paid_at = NULL, method = NULL, updated_at = datetime('now') WHERE id = ?").bind(paymentId).run();
  } else {
    await db
      .prepare("UPDATE payments SET status = 'cobrado', paid_at = ?, method = ?, invoice_number = COALESCE(?, invoice_number), updated_at = datetime('now') WHERE id = ?")
      .bind(optionalDate(formData, "paid_at") ?? todayInSpain(), text(formData, "method", 40) || null, text(formData, "invoice_number", 40) || null, paymentId)
      .run();
    await logActivity(db, payment.client_id, payment.lead_id, "sistema", `Cobrado: ${payment.concept} (${payment.amount} €)`, user.email);
  }
  revalidatePath("/crm", "layout");
}

export async function updatePaymentAction(formData: FormData) {
  await requireUser();
  const concept = text(formData, "concept", 200);
  const amount = money(formData, "amount");
  if (!concept || amount <= 0) return;
  const db = await getDb();
  await db
    .prepare("UPDATE payments SET concept = ?, amount = ?, due_date = COALESCE(?, due_date), invoice_number = ?, updated_at = datetime('now') WHERE id = ?")
    .bind(concept, amount, optionalDate(formData, "due_date"), text(formData, "invoice_number", 40) || null, id(formData))
    .run();
  revalidatePath("/crm", "layout");
}

export async function deletePaymentAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  await db.prepare("DELETE FROM payments WHERE id = ?").bind(id(formData)).run();
  revalidatePath("/crm", "layout");
}

/* --------------------------------------------------------------- Archivos */

export async function deleteFileAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  const fileId = id(formData);
  const file = await db.prepare("SELECT storage_key FROM files WHERE id = ?").bind(fileId).first<{ storage_key: string }>();
  if (!file) return;
  const env = await getEnv();
  await env.FILES.delete(file.storage_key);
  await db.prepare("DELETE FROM files WHERE id = ?").bind(fileId).run();
  revalidatePath("/crm", "layout");
}

/* -------------------------------------------------------------- Historial */

export async function addActivityAction(formData: FormData) {
  const user = await requireUser();
  const body = text(formData, "body");
  if (!body) return;
  const kind = text(formData, "kind", 20);
  const leadValue = Number(formData.get("leadId"));
  const db = await getDb();
  const clientId = id(formData, "clientId");
  await logActivity(
    db,
    clientId,
    Number.isInteger(leadValue) && leadValue > 0 ? leadValue : null,
    ACTIVITY_KINDS.some((item) => item.id === kind && item.id !== "sistema") ? kind : "nota",
    body,
    user.email
  );
  await db.prepare("UPDATE clients SET updated_at = datetime('now') WHERE id = ?").bind(clientId).run();
  revalidatePath("/crm", "layout");
}

export async function deleteActivityAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  await db.prepare("DELETE FROM activities WHERE id = ? AND kind <> 'sistema'").bind(id(formData)).run();
  revalidatePath("/crm", "layout");
}

/* ------------------------------------------------------------------- Web */

export async function moveSectionAction(formData: FormData) {
  await requireUser();
  const sectionId = text(formData, "section");
  const direction = text(formData, "direction") === "up" ? -1 : 1;
  const sections = await getHomeSections();
  const index = sections.findIndex((section) => section.id === sectionId);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= sections.length) return;
  [sections[index], sections[target]] = [sections[target], sections[index]];
  await writeSetting("home_sections", sections);
  revalidatePath("/crm/web");
  revalidatePath("/");
}

export async function toggleSectionAction(formData: FormData) {
  await requireUser();
  const sectionId = text(formData, "section");
  const sections = await getHomeSections();
  const section = sections.find((item) => item.id === sectionId);
  if (!section) return;
  section.visible = !section.visible;
  await writeSetting("home_sections", sections);
  revalidatePath("/crm/web");
  revalidatePath("/");
}

export async function resetSectionsAction() {
  await requireUser();
  await writeSetting(
    "home_sections",
    HOME_SECTIONS.map((section) => ({ id: section.id, visible: true }))
  );
  revalidatePath("/crm/web");
  revalidatePath("/");
}

export async function saveOfferAction(formData: FormData) {
  await requireUser();
  const current = await getOffer();
  const until = text(formData, "until", 10);
  const href = text(formData, "href", 300);
  await writeSetting("offer", {
    ...current,
    enabled: formData.get("enabled") === "on",
    text: text(formData, "text", 140),
    ctaLabel: text(formData, "ctaLabel", 30) || "Lo quiero",
    // Solo enlaces de la propia web o https, nunca javascript: ni similares.
    href: href.startsWith("/") || href.startsWith("https://") ? href : "/#contacto",
    until: /^\d{4}-\d{2}-\d{2}$/.test(until) ? until : "",
    translations: Object.fromEntries(
      (["ca", "en"] as const)
        .map((lang) => [lang, { text: text(formData, `text_${lang}`, 140), ctaLabel: text(formData, `cta_${lang}`, 30) }] as const)
        .filter(([, value]) => value.text !== "")
        .map(([lang, value]) => [lang, { text: value.text, ctaLabel: value.ctaLabel || (lang === "en" ? "I want it" : "El vull") }])
    ),
  });
  revalidatePath("/crm/web");
}

/* ------------------------------------------------------- Fechas especiales */

export type SeasonFormState = { error?: string; saved?: boolean };

export async function saveSeasonAction(_state: SeasonFormState, formData: FormData): Promise<SeasonFormState> {
  await requireUser();
  const slug = text(formData, "slug", 40);
  const db = await getDb();
  const enabled = formData.get("enabled") === "on" ? 1 : 0;

  if (slug === "blackfriday") {
    await db.prepare("UPDATE seasons SET enabled = ? WHERE slug = ?").bind(enabled, slug).run();
  } else {
    const start = displayToMd(text(formData, "start", 5));
    const end = displayToMd(text(formData, "end", 5));
    if (!start || !end) return { error: "Escribe las fechas como día/mes, por ejemplo 01/12." };
    await db
      .prepare("UPDATE seasons SET enabled = ?, start_md = ?, end_md = ? WHERE slug = ?")
      .bind(enabled, start, end, slug)
      .run();
  }
  revalidatePath("/crm/fechas");
  return { saved: true };
}

const discountSchema = z.coerce.number().int().min(0).max(90);

export async function saveBlackFridayAction(formData: FormData) {
  await requireUser();
  const year = id(formData, "year");
  const decision = text(formData, "decision");
  const discounts = {
    web: discountSchema.parse(formData.get("web")),
    "web-crm": discountSchema.parse(formData.get("web-crm")),
    completo: discountSchema.parse(formData.get("completo")),
  };
  const status = decision === "aprobar" ? "aprobado" : decision === "rechazar" ? "rechazado" : "pendiente";
  const db = await getDb();
  await db
    .prepare(
      `INSERT INTO black_friday (year, discounts, status, decided_at) VALUES (?, ?, ?, CASE WHEN ? = 'pendiente' THEN NULL ELSE datetime('now') END)
       ON CONFLICT(year) DO UPDATE SET discounts = excluded.discounts, status = excluded.status, decided_at = excluded.decided_at`
    )
    .bind(year, JSON.stringify(discounts), status, status)
    .run();
  revalidatePath("/crm", "layout");
  revalidatePath("/");
}

/* -------------------------------------------------------------- Servicios */

function serviceFields(formData: FormData) {
  return {
    name: text(formData, "name", 120),
    description: text(formData, "description", 300),
    category: text(formData, "category", 60) || "Servicios",
    price: Math.max(0, Number(String(formData.get("price") ?? "0").replace(",", ".")) || 0),
    billing: text(formData, "billing") === "mensual" ? "mensual" : "unico",
  };
}

export async function createServiceAction(formData: FormData) {
  await requireUser();
  const fields = serviceFields(formData);
  if (!fields.name) return;
  const db = await getDb();
  await db
    .prepare(
      "INSERT INTO services (name, description, category, price, billing, sort) VALUES (?, ?, ?, ?, ?, (SELECT COALESCE(MAX(sort), 0) + 1 FROM services))"
    )
    .bind(fields.name, fields.description, fields.category, fields.price, fields.billing)
    .run();
  revalidatePath("/crm/servicios");
}

export async function updateServiceAction(formData: FormData) {
  await requireUser();
  const fields = serviceFields(formData);
  if (!fields.name) return;
  const db = await getDb();
  await db
    .prepare("UPDATE services SET name = ?, description = ?, category = ?, price = ?, billing = ?, active = ? WHERE id = ?")
    .bind(fields.name, fields.description, fields.category, fields.price, fields.billing, formData.get("active") === "on" ? 1 : 0, id(formData))
    .run();
  revalidatePath("/crm/servicios");
}

export async function deleteServiceAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  await db.prepare("DELETE FROM services WHERE id = ?").bind(id(formData)).run();
  revalidatePath("/crm/servicios");
}

/* ----------------------------------------------------------- Presupuestos */

const quoteSchema = z.object({
  id: z.number().int().positive().nullable(),
  title: z.string().trim().min(1).max(150),
  clientName: z.string().trim().max(100),
  clientCompany: z.string().trim().max(150),
  leadId: z.number().int().positive().nullable(),
  lines: z
    .array(
      z.object({
        id: z.string().max(20),
        name: z.string().trim().min(1).max(150),
        description: z.string().max(400),
        qty: z.number().min(0).max(1000),
        price: z.number().min(0).max(1_000_000),
        billing: z.enum(["unico", "mensual"]),
      })
    )
    .max(100),
  discountType: z.enum(["pct", "eur"]),
  discountValue: z.number().min(0).max(1_000_000),
  includeVat: z.boolean(),
  notes: z.string().max(3000),
});

export type SaveQuoteResult = { ok: true; id: number } | { ok: false; error: string };

export async function saveQuoteAction(input: unknown): Promise<SaveQuoteResult> {
  const user = await requireUser();
  const parsed = quoteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Revisa el presupuesto: pon un título y un nombre a cada línea." };
  const quote = parsed.data;
  const db = await getDb();
  const values = [
    quote.leadId,
    quote.title,
    quote.clientName || null,
    quote.clientCompany || null,
    JSON.stringify(quote.lines),
    quote.discountType,
    quote.discountValue,
    quote.includeVat ? 1 : 0,
    quote.notes || null,
  ];

  // El valor de la oportunidad pasa a ser el del último presupuesto guardado (sin IVA).
  const syncOpportunity = async (quoteId: number, isNew: boolean) => {
    if (!quote.leadId) return;
    const totals = computeTotals({ ...quote, includeVat: false });
    await db
      .prepare("UPDATE leads SET value_once = ?, value_monthly = ?, updated_at = datetime('now') WHERE id = ?")
      .bind(Math.round(totals.oneTimeNet * 100) / 100, Math.round(totals.monthlySubtotal * 100) / 100, quote.leadId)
      .run();
    if (isNew) {
      const lead = await db.prepare("SELECT client_id FROM leads WHERE id = ?").bind(quote.leadId).first<{ client_id: number }>();
      if (lead) await logActivity(db, lead.client_id, quote.leadId, "sistema", `Presupuesto creado: ${quote.title} (#${quoteId})`, user.email);
      // Al presupuestar algo que aún no estaba en propuesta, pasa a "Propuesta".
      const current = await db.prepare("SELECT status FROM leads WHERE id = ?").bind(quote.leadId).first<{ status: string }>();
      if (current && ["nuevo", "contactado", "reunion"].includes(current.status)) await changeStage(db, quote.leadId, "propuesta", user.email);
    }
  };

  if (quote.id) {
    await db
      .prepare(
        "UPDATE quotes SET lead_id = ?, title = ?, client_name = ?, client_company = ?, items = ?, discount_type = ?, discount_value = ?, include_vat = ?, notes = ?, updated_at = datetime('now') WHERE id = ?"
      )
      .bind(...values, quote.id)
      .run();
    await syncOpportunity(quote.id, false);
    revalidatePath("/crm", "layout");
    return { ok: true, id: quote.id };
  }

  const result = await db
    .prepare(
      "INSERT INTO quotes (lead_id, title, client_name, client_company, items, discount_type, discount_value, include_vat, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    )
    .bind(...values)
    .run();
  const newId = Number(result.meta.last_row_id);
  await syncOpportunity(newId, true);
  revalidatePath("/crm", "layout");
  return { ok: true, id: newId };
}

export async function updateQuoteStatusAction(formData: FormData) {
  const user = await requireUser();
  const status = text(formData, "status");
  if (!QUOTE_STATUSES.some((item) => item.id === status)) return;
  const db = await getDb();
  const quoteId = id(formData);
  await db.prepare("UPDATE quotes SET status = ?, updated_at = datetime('now') WHERE id = ?").bind(status, quoteId).run();
  const linked = await db.prepare("SELECT q.lead_id, q.title, l.client_id FROM quotes q JOIN leads l ON l.id = q.lead_id WHERE q.id = ?").bind(quoteId).first<{ lead_id: number; title: string; client_id: number }>();
  if (linked) {
    await logActivity(db, linked.client_id, linked.lead_id, "sistema", `Presupuesto «${linked.title}»: ${quoteStatus(status).label.toLowerCase()}`, user.email);
    if (status === "aceptado") await changeStage(db, linked.lead_id, "ganado", user.email);
  }
  revalidatePath("/crm", "layout");
}

export async function deleteQuoteAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  await db.prepare("DELETE FROM quotes WHERE id = ?").bind(id(formData)).run();
  redirect("/crm/presupuestos");
}

/* ---------------------------------------------------------------- Ajustes */

export async function addUserAction(formData: FormData) {
  await requireUser();
  const email = normalizeEmail(text(formData, "email", 200));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
  const db = await getDb();
  await db.prepare("INSERT OR IGNORE INTO users (email, name) VALUES (?, ?)").bind(email, text(formData, "name", 80) || null).run();
  revalidatePath("/crm/ajustes");
}

export async function removeUserAction(formData: FormData) {
  const user = await requireUser();
  const userId = id(formData);
  if (userId === user.id) return; // No te puedes quitar a ti mismo.
  const db = await getDb();
  const target = await db.prepare("SELECT email FROM users WHERE id = ?").bind(userId).first<{ email: string }>();
  if (!target) return;
  await db.batch([
    db.prepare("DELETE FROM sessions WHERE email = ?").bind(target.email),
    db.prepare("DELETE FROM users WHERE id = ?").bind(userId),
  ]);
  revalidatePath("/crm/ajustes");
}

/* --------------------------------------------------- Accesos de clientes */

const accessSchema = z.object({
  kind: z.enum(ACCESS_KINDS.map((kind) => kind.id) as [AccessKind, ...AccessKind[]]).catch("otro"),
  label: z.string().trim().min(1).max(120),
  url: z.string().trim().max(500),
  username: z.string().trim().max(200),
  password: z.string().max(500),
  notes: z.string().trim().max(2000),
});

function readAccess(formData: FormData) {
  return accessSchema.safeParse({
    kind: formData.get("kind"),
    label: formData.get("label") ?? "",
    url: formData.get("url") ?? "",
    username: formData.get("username") ?? "",
    password: formData.get("password") ?? "",
    notes: formData.get("notes") ?? "",
  });
}

export async function createAccessAction(formData: FormData) {
  await requireUser();
  const clientId = id(formData, "clientId");
  const parsed = readAccess(formData);
  if (!parsed.success) return;
  const data = parsed.data;
  const db = await getDb();
  await db
    .prepare("INSERT INTO client_access (client_id, kind, label, url, username, secret_enc, notes) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(clientId, data.kind, data.label, data.url || null, data.username || null, data.password ? await encryptSecret(data.password) : null, data.notes || null)
    .run();
  revalidatePath(`/crm/clientes/${clientId}`);
}

/** Edita un acceso. La contraseña solo cambia si se escribe una nueva (o se marca «quitar»). */
export async function updateAccessAction(formData: FormData) {
  await requireUser();
  const accessId = id(formData);
  const parsed = readAccess(formData);
  if (!parsed.success) return;
  const data = parsed.data;
  const db = await getDb();
  const row = await db.prepare("SELECT client_id, secret_enc FROM client_access WHERE id = ?").bind(accessId).first<{ client_id: number; secret_enc: string | null }>();
  if (!row) return;
  const secret = formData.get("clearPassword") ? null : data.password ? await encryptSecret(data.password) : row.secret_enc;
  await db
    .prepare("UPDATE client_access SET kind = ?, label = ?, url = ?, username = ?, secret_enc = ?, notes = ?, updated_at = datetime('now') WHERE id = ?")
    .bind(data.kind, data.label, data.url || null, data.username || null, secret, data.notes || null, accessId)
    .run();
  revalidatePath(`/crm/clientes/${row.client_id}`);
}

export async function deleteAccessAction(formData: FormData) {
  await requireUser();
  const accessId = id(formData);
  const db = await getDb();
  const row = await db.prepare("SELECT client_id FROM client_access WHERE id = ?").bind(accessId).first<{ client_id: number }>();
  if (!row) return;
  await db.prepare("DELETE FROM client_access WHERE id = ?").bind(accessId).run();
  revalidatePath(`/crm/clientes/${row.client_id}`);
}

/** Descifra una contraseña para verla o copiarla (solo con sesión iniciada). */
export async function revealAccessAction(accessId: number): Promise<{ ok: true; value: string } | { ok: false; error: string }> {
  await requireUser();
  if (!Number.isInteger(accessId)) return { ok: false, error: "Acceso no válido." };
  const db = await getDb();
  const row = await db.prepare("SELECT secret_enc FROM client_access WHERE id = ?").bind(accessId).first<{ secret_enc: string | null }>();
  if (!row?.secret_enc) return { ok: false, error: "No hay contraseña guardada." };
  try {
    return { ok: true, value: await decryptSecret(row.secret_enc) };
  } catch (error) {
    console.error("[accesos] No se ha podido descifrar:", error);
    return { ok: false, error: "No se ha podido descifrar la contraseña." };
  }
}

/* ------------------------------------------------------- Avisos al móvil */

const pushSchema = z.object({
  endpoint: z.url().max(1000),
  keys: z.object({ p256dh: z.string().min(20).max(200), auth: z.string().min(8).max(100) }),
});

export async function savePushSubscriptionAction(subscription: unknown, device: string) {
  const user = await requireUser();
  const parsed = pushSchema.safeParse(subscription);
  if (!parsed.success || !parsed.data.endpoint.startsWith("https://")) return { ok: false as const };
  const { endpoint, keys } = parsed.data;
  const db = await getDb();
  await db
    .prepare(
      `INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth, device) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(endpoint) DO UPDATE SET user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, device = excluded.device`
    )
    .bind(user.id, endpoint, keys.p256dh, keys.auth, device.slice(0, 80) || null)
    .run();
  revalidatePath("/crm/ajustes");
  return { ok: true as const };
}

export async function removePushSubscriptionAction(endpoint: string) {
  const user = await requireUser();
  const db = await getDb();
  await db.prepare("DELETE FROM push_subscriptions WHERE endpoint = ? AND user_id = ?").bind(endpoint, user.id).run();
  revalidatePath("/crm/ajustes");
}

export async function deletePushDeviceAction(formData: FormData) {
  const user = await requireUser();
  const db = await getDb();
  await db.prepare("DELETE FROM push_subscriptions WHERE id = ? AND user_id = ?").bind(id(formData), user.id).run();
  revalidatePath("/crm/ajustes");
}

export async function testPushAction(): Promise<{ sent: number; failed: number }> {
  const user = await requireUser();
  const result = await notify({ title: "Avisos activados", body: "Así te llegarán las solicitudes nuevas y el resumen de cada mañana.", url: "/crm", tag: "prueba" }, user.id);
  revalidatePath("/crm/ajustes");
  return { sent: result.sent, failed: result.failed + result.removed };
}

/* ---------------------------------------------------- Opiniones y reseñas */

export type ReviewRequestResult =
  | { ok: true; url: string; whatsapp: string | null; emailed: boolean; googleReviewUrl: string }
  | { ok: false; error: string };

/** Crea el enlace personal de opinión y, si se pide, lo envía por email al cliente. */
export async function requestReviewAction(input: { clientId: number; projectId?: number | null; via: "enlace" | "whatsapp" | "email" }): Promise<ReviewRequestResult> {
  const user = await requireUser();
  const db = await getDb();
  const client = await db.prepare("SELECT id, name, contact_name, email, phone FROM clients WHERE id = ?").bind(input.clientId).first<{
    id: number;
    name: string;
    contact_name: string | null;
    email: string | null;
    phone: string | null;
  }>();
  if (!client) return { ok: false, error: "Ese cliente ya no existe." };
  if (input.via === "email" && !client.email) return { ok: false, error: "Este cliente no tiene email. Añádelo en Datos o envíalo por WhatsApp." };
  if (input.via === "whatsapp" && !client.phone) return { ok: false, error: "Este cliente no tiene teléfono. Añádelo en Datos o copia el enlace." };

  const token = await createReviewRequest(client.id, input.projectId ?? null, input.via);
  const url = reviewLink(token);
  const first = (client.contact_name || "").split(" ")[0];
  const text = `Hola${first ? ` ${first}` : ""}, soy Javier de Yidox Studio. ¿Nos cuentas en un minuto qué te ha parecido el proyecto? Nos ayuda muchísimo: ${url}`;
  const phone = client.phone ? client.phone.replace(/\D/g, "").replace(/^(?!34)(\d{9})$/, "34$1") : null;

  let emailed = false;
  if (input.via === "email") {
    try {
      await sendReviewRequestEmail(client.email!, client.contact_name, url);
      emailed = true;
    } catch (error) {
      console.error("[opiniones] Error enviando el email:", error);
      return { ok: false, error: "No se ha podido enviar el email. Prueba por WhatsApp o copia el enlace." };
    }
  }
  const via = { enlace: "con enlace", whatsapp: "por WhatsApp", email: "por email" }[input.via];
  await logActivity(db, client.id, null, input.via === "email" ? "email" : input.via === "whatsapp" ? "whatsapp" : "sistema", `Opinión pedida ${via}`, user.name || user.email);
  revalidatePath(`/crm/clientes/${client.id}`);
  const { googleReviewUrl } = await getReviewSettings();
  return { ok: true, url, whatsapp: phone ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}` : null, emailed, googleReviewUrl };
}

const reviewSchema = z.object({
  token: z.string().min(20).max(40),
  rating: z.coerce.number().int().min(1).max(5),
  quote: z.string().trim().min(10, "Escribe al menos una frase.").max(1200),
  author: z.string().trim().min(2, "Pon tu nombre.").max(80),
  role: z.string().trim().max(80),
  consent: z.boolean(),
  website: z.string().max(0).optional(),
});

export type ReviewFormState = { status: "idle" | "error" | "done"; error?: string; googleReviewUrl?: string };

/** Formulario público /opinion/<token>: cada enlace sirve para una sola opinión. */
export async function submitReviewAction(_prev: ReviewFormState, formData: FormData): Promise<ReviewFormState> {
  const parsed = reviewSchema.safeParse({
    token: formData.get("token"),
    rating: formData.get("rating"),
    quote: formData.get("quote") ?? "",
    author: formData.get("author") ?? "",
    role: formData.get("role") ?? "",
    consent: formData.get("consent") === "on",
    website: formData.get("website") ?? "",
  });
  if (!parsed.success) return { status: "error", error: parsed.error.issues[0]?.message ?? "Revisa el formulario." };
  const request = await getReviewRequest(parsed.data.token);
  if (!request) return { status: "error", error: "Este enlace no es válido." };
  const { googleReviewUrl } = await getReviewSettings();
  if (request.answered_at) return { status: "done", googleReviewUrl };

  const data = parsed.data;
  const db = await getDb();
  await db.batch([
    db
      .prepare("INSERT INTO testimonials (client_id, project_id, author, role, company, quote, rating, consent, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'cliente')")
      .bind(request.client_id, request.project_id, data.author, data.role || null, request.client_name, data.quote, data.rating, data.consent ? 1 : 0),
    db.prepare("UPDATE review_requests SET answered_at = datetime('now') WHERE id = ? AND answered_at IS NULL").bind(request.id),
  ]);
  await logActivity(db, request.client_id, null, "sistema", `Ha dejado su opinión: ${"★".repeat(data.rating)}${"☆".repeat(5 - data.rating)} «${data.quote.slice(0, 140)}»`);
  try {
    await notify({
      title: `Nueva opinión de ${request.client_name} ${"★".repeat(data.rating)}`,
      body: data.quote.slice(0, 160),
      url: "/crm/opiniones",
      tag: `opinion-${request.id}`,
    });
  } catch (error) {
    console.error("[opiniones] Error enviando el aviso:", error);
  }
  revalidatePath("/crm/opiniones");
  return { status: "done", googleReviewUrl };
}

export async function setTestimonialStatusAction(formData: FormData) {
  await requireUser();
  const status = text(formData, "status", 20);
  if (!["publicado", "oculto", "pendiente"].includes(status)) return;
  const db = await getDb();
  // Solo se publica lo que el cliente autorizó (o lo que añades tú a mano).
  await db
    .prepare(`UPDATE testimonials SET status = ? WHERE id = ? ${status === "publicado" ? "AND consent = 1" : ""}`)
    .bind(status, id(formData))
    .run();
  revalidatePath("/crm/opiniones");
  revalidatePath("/");
}

export async function moveTestimonialAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  const { results } = await db.prepare("SELECT id FROM testimonials WHERE status = 'publicado' ORDER BY position, created_at DESC").all<{ id: number }>();
  const ids = results.map((row) => row.id);
  const index = ids.indexOf(id(formData));
  const target = index + (text(formData, "dir", 4) === "up" ? -1 : 1);
  if (index < 0 || target < 0 || target >= ids.length) return;
  [ids[index], ids[target]] = [ids[target], ids[index]];
  await db.batch(ids.map((testimonialId, position) => db.prepare("UPDATE testimonials SET position = ? WHERE id = ?").bind(position, testimonialId)));
  revalidatePath("/crm/opiniones");
  revalidatePath("/");
}

export async function updateTestimonialAction(formData: FormData) {
  await requireUser();
  const quote = text(formData, "quote", 1200);
  const author = text(formData, "author", 80);
  if (!quote || !author) return;
  const rating = Math.min(5, Math.max(1, Number(formData.get("rating")) || 5));
  const db = await getDb();
  await db
    .prepare("UPDATE testimonials SET author = ?, role = ?, company = ?, quote = ?, rating = ? WHERE id = ?")
    .bind(author, text(formData, "role", 80) || null, text(formData, "company", 80) || null, quote, rating, id(formData))
    .run();
  revalidatePath("/crm/opiniones");
  revalidatePath("/");
}

export async function createTestimonialAction(formData: FormData) {
  await requireUser();
  const quote = text(formData, "quote", 1200);
  const author = text(formData, "author", 80);
  if (!quote || !author) return;
  const rating = Math.min(5, Math.max(1, Number(formData.get("rating")) || 5));
  const db = await getDb();
  await db
    .prepare("INSERT INTO testimonials (author, role, company, quote, rating, status, consent, source, position) VALUES (?, ?, ?, ?, ?, 'publicado', 1, 'manual', 999)")
    .bind(author, text(formData, "role", 80) || null, text(formData, "company", 80) || null, quote, rating)
    .run();
  revalidatePath("/crm/opiniones");
  revalidatePath("/");
}

export async function deleteTestimonialAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  await db.prepare("DELETE FROM testimonials WHERE id = ?").bind(id(formData)).run();
  revalidatePath("/crm/opiniones");
  revalidatePath("/");
}

export async function saveReviewSettingsAction(formData: FormData) {
  await requireUser();
  let url = text(formData, "googleReviewUrl", 500);
  // También vale el identificador del negocio en Google (Place ID): se convierte en el enlace para escribir reseña.
  if (/^ChIJ[\w-]{10,}$/.test(url)) url = `https://search.google.com/local/writereview?placeid=${url}`;
  if (url && !/^https:\/\/(g\.page|search\.google\.com|www\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl|maps\.google\.[a-z.]+)\//i.test(url)) return;
  await writeSetting("reviews", { googleReviewUrl: url });
  revalidatePath("/crm/opiniones");
}

/* ---------------------------------------------------------- Buscador ⌘K */

export type SearchResult = { group: string; href: string; title: string; detail: string };

/** Busca en clientes, oportunidades, presupuestos y proyectos (máx. 5 por grupo). */
export async function searchCrmAction(query: string): Promise<SearchResult[]> {
  await requireUser();
  const q = query.trim().slice(0, 80);
  if (q.length < 2) return [];
  const like = `%${q.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
  const db = await getDb();
  const [clients, leads, quotes, projects, prospects] = await db.batch<Record<string, string | number | null>>([
    db
      .prepare(
        `SELECT id, name, contact_name, email, phone, city FROM clients
         WHERE name LIKE ?1 ESCAPE '\\' OR contact_name LIKE ?1 ESCAPE '\\' OR email LIKE ?1 ESCAPE '\\' OR phone LIKE ?1 ESCAPE '\\' OR city LIKE ?1 ESCAPE '\\'
         ORDER BY updated_at DESC LIMIT 5`
      )
      .bind(like),
    db
      .prepare(
        `SELECT l.id, l.title, l.status, c.name AS client FROM leads l JOIN clients c ON c.id = l.client_id
         WHERE l.title LIKE ?1 ESCAPE '\\' OR l.message LIKE ?1 ESCAPE '\\' OR c.name LIKE ?1 ESCAPE '\\'
         ORDER BY l.created_at DESC LIMIT 5`
      )
      .bind(like),
    db
      .prepare(
        `SELECT q.id, q.title, q.status, c.name AS client FROM quotes q LEFT JOIN leads l ON l.id = q.lead_id LEFT JOIN clients c ON c.id = l.client_id
         WHERE q.title LIKE ?1 ESCAPE '\\' OR c.name LIKE ?1 ESCAPE '\\' ORDER BY q.updated_at DESC LIMIT 5`
      )
      .bind(like),
    db
      .prepare(
        `SELECT p.id, p.name, p.phase, c.name AS client FROM projects p JOIN clients c ON c.id = p.client_id
         WHERE p.name LIKE ?1 ESCAPE '\\' OR c.name LIKE ?1 ESCAPE '\\' ORDER BY p.created_at DESC LIMIT 5`
      )
      .bind(like),
    db
      .prepare(
        `SELECT id, name, city, status FROM prospects
         WHERE name LIKE ?1 ESCAPE '\\' OR contact_name LIKE ?1 ESCAPE '\\' OR phone LIKE ?1 ESCAPE '\\' OR email LIKE ?1 ESCAPE '\\'
         ORDER BY COALESCE(score_manual, score) DESC LIMIT 5`
      )
      .bind(like),
  ]);
  return [
    ...clients.results.map((row) => ({
      group: "Clientes",
      href: `/crm/clientes/${row.id}`,
      title: String(row.name),
      detail: [row.contact_name !== row.name ? row.contact_name : null, row.email, row.city].filter(Boolean).join(" · "),
    })),
    ...leads.results.map((row) => ({
      group: "Oportunidades",
      href: `/crm/embudo/${row.id}`,
      title: String(row.title || "Sin título"),
      detail: `${row.client} · ${leadStatus(String(row.status)).label}`,
    })),
    ...quotes.results.map((row) => ({
      group: "Presupuestos",
      href: `/crm/presupuestos/${row.id}`,
      title: String(row.title),
      detail: [row.client, quoteStatus(String(row.status)).label].filter(Boolean).join(" · "),
    })),
    ...projects.results.map((row) => ({
      group: "Proyectos",
      href: `/crm/proyectos/${row.id}`,
      title: String(row.name),
      detail: `${row.client} · ${projectPhase(String(row.phase)).label}`,
    })),
    ...prospects.results.map((row) => ({
      group: "Prospección",
      href: `/crm/prospeccion/${row.id}`,
      title: String(row.name),
      detail: [row.city, prospectStatus(String(row.status)).label].filter(Boolean).join(" · "),
    })),
  ];
}

/* ------------------------------------------------------------ Prospección */

const importRowSchema = z.object({
  name: z.string().max(400),
  category: z.string().max(400).nullish(),
  website: z.string().max(600).nullish(),
  phone: z.string().max(100).nullish(),
  email: z.string().max(300).nullish(),
  city: z.string().max(300).nullish(),
  address: z.string().max(600).nullish(),
  google_rating: z.number().nullish(),
  google_reviews: z.number().nullish(),
  employees: z.number().nullish(),
  contact_name: z.string().max(300).nullish(),
  notes: z.string().max(4000).nullish(),
});

/** Importa un bloque de filas (el navegador envía el archivo en trozos de 250). */
export async function importProspectsAction(input: { filename: string; importId?: number | null; rows: unknown[] }) {
  await requireUser();
  const parsed = z.array(importRowSchema).max(300).safeParse(input.rows);
  if (!parsed.success) return { ok: false as const, error: "Hay filas con un formato que no se entiende." };
  const db = await getDb();
  let importId = input.importId ?? null;
  if (!importId) {
    const created = await db.prepare("INSERT INTO prospect_imports (filename) VALUES (?)").bind(input.filename.slice(0, 160)).run();
    importId = Number(created.meta.last_row_id);
  }
  const result = await importProspects(db, importId, parsed.data);
  revalidatePath("/crm/prospeccion");
  return { ok: true as const, importId, ...result };
}

/** Deshace una importación: borra las empresas de ese archivo que aún no has tocado. */
export async function deleteImportAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  await db.prepare("DELETE FROM prospects WHERE import_id = ? AND status = 'por_contactar' AND attempts = 0").bind(id(formData)).run();
  revalidatePath("/crm/prospeccion");
}

/** Se llama al pulsar WhatsApp o Email (el mensaje se abre en otra pestaña). */
export async function contactProspectAction(prospectId: number, channel: "whatsapp" | "email") {
  await requireUser();
  if (!Number.isInteger(prospectId) || !["whatsapp", "email"].includes(channel)) return;
  const prospect = await getProspect(prospectId);
  if (!prospect) return;
  const db = await getDb();
  await registerContact(db, prospect, channel);
  revalidatePath("/crm/prospeccion");
  revalidatePath(`/crm/prospeccion/${prospectId}`);
}

export async function setProspectStatusAction(formData: FormData) {
  await requireUser();
  const prospectId = id(formData);
  const status = text(formData, "status", 20);
  if (!PROSPECT_STATUSES.some((item) => item.id === status)) return;
  const reason = text(formData, "reason", 300);
  const db = await getDb();
  const keepFollowUp = status === "contactado" || status === "por_contactar";
  await db
    .prepare(
      `UPDATE prospects SET status = ?, discard_reason = ?, next_action_date = CASE WHEN ? THEN next_action_date ELSE NULL END,
         updated_at = datetime('now') WHERE id = ?`
    )
    .bind(status, status === "descartado" ? reason || null : null, keepFollowUp ? 1 : 0, prospectId)
    .run();
  await logProspectEvent(db, prospectId, "estado", `Estado: ${prospectStatus(status).label}${status === "descartado" && reason ? ` (${reason})` : ""}`);
  revalidatePath("/crm/prospeccion");
  revalidatePath(`/crm/prospeccion/${prospectId}`);
}

/** Cambia la fecha del próximo seguimiento (vacío = sin seguimiento). */
export async function setProspectFollowUpAction(formData: FormData) {
  await requireUser();
  const prospectId = id(formData);
  const date = optionalDate(formData, "date");
  const db = await getDb();
  await db.prepare("UPDATE prospects SET next_action_date = ?, updated_at = datetime('now') WHERE id = ?").bind(date, prospectId).run();
  revalidatePath("/crm/prospeccion");
  revalidatePath(`/crm/prospeccion/${prospectId}`);
}

export async function updateProspectAction(formData: FormData) {
  await requireUser();
  const prospectId = id(formData);
  const name = text(formData, "name", 160);
  if (!name) return;
  const num = (key: string) => {
    const value = String(formData.get(key) ?? "").trim().replace(",", ".");
    return value === "" || !Number.isFinite(Number(value)) ? null : Number(value);
  };
  const data = {
    name,
    sector: text(formData, "sector", 60) || null,
    city: text(formData, "city", 120) || null,
    address: text(formData, "address", 300) || null,
    website: text(formData, "website", 300) || null,
    phone: text(formData, "phone", 40) || null,
    email: text(formData, "email", 160).toLowerCase() || null,
    contact_name: text(formData, "contact_name", 120) || null,
    google_rating: num("google_rating"),
    google_reviews: num("google_reviews"),
    employees: num("employees"),
    notes: text(formData, "notes", 2000) || null,
  };
  const manual = num("score_manual");
  const score = scoreProspect(data).total;
  const db = await getDb();
  await db
    .prepare(
      `UPDATE prospects SET name = ?, sector = ?, city = ?, address = ?, website = ?, phone = ?, email = ?, contact_name = ?,
         google_rating = ?, google_reviews = ?, employees = ?, notes = ?, score = ?, score_manual = ?, updated_at = datetime('now')
       WHERE id = ?`
    )
    .bind(
      data.name, data.sector, data.city, data.address, data.website, data.phone, data.email, data.contact_name,
      data.google_rating, data.google_reviews, data.employees, data.notes, score,
      manual === null ? null : Math.max(0, Math.min(100, Math.round(manual))), prospectId
    )
    .run();
  revalidatePath("/crm/prospeccion");
  revalidatePath(`/crm/prospeccion/${prospectId}`);
}

export async function addProspectNoteAction(formData: FormData) {
  await requireUser();
  const body = text(formData, "body", 2000);
  if (!body) return;
  const prospectId = id(formData);
  const db = await getDb();
  await logProspectEvent(db, prospectId, "nota", body);
  revalidatePath(`/crm/prospeccion/${prospectId}`);
}

export async function deleteProspectAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  await db.prepare("DELETE FROM prospects WHERE id = ?").bind(id(formData)).run();
  revalidatePath("/crm/prospeccion");
  redirect("/crm/prospeccion");
}

/** Interesado: crea el cliente (o usa el que ya existe) y una oportunidad en «Nuevo» del embudo. */
export async function convertProspectAction(formData: FormData) {
  const user = await requireUser();
  const prospect = await getProspect(id(formData));
  if (!prospect) return;
  const db = await getDb();
  let leadId = prospect.lead_id;
  if (!leadId) {
    const clientId = await findOrCreateClient(db, {
      name: prospect.contact_name || prospect.name,
      company: prospect.name,
      email: prospect.email,
      phone: prospect.phone,
    });
    await db
      .prepare(
        `UPDATE clients SET sector = COALESCE(sector, ?), city = COALESCE(city, ?), website = COALESCE(website, ?),
           phone = COALESCE(phone, ?), updated_at = datetime('now') WHERE id = ?`
      )
      .bind(prospect.sector, prospect.city, prospect.website, prospect.phone, clientId)
      .run();
    leadId = await createOpportunity(db, {
      clientId,
      title: `Prospección: ${prospect.name}`,
      message: prospect.notes,
      source: "prospeccion",
      author: user.name || user.email,
    });
    await db
      .prepare("UPDATE prospects SET status = 'interesado', client_id = ?, lead_id = ?, next_action_date = NULL, updated_at = datetime('now') WHERE id = ?")
      .bind(clientId, leadId, prospect.id)
      .run();
    await logProspectEvent(db, prospect.id, "sistema", "Pasa a cliente con una oportunidad en el embudo");
    await logActivity(db, clientId, leadId, "sistema", "Viene de prospección (contacto en frío)");
  }
  revalidatePath("/crm", "layout");
  redirect(`/crm/embudo/${leadId}`);
}

export async function saveProspectTemplatesAction(formData: FormData) {
  await requireUser();
  await writeSetting("prospect_templates", {
    whatsapp: text(formData, "whatsapp", 1500) || DEFAULT_TEMPLATES.whatsapp,
    emailSubject: text(formData, "emailSubject", 200) || DEFAULT_TEMPLATES.emailSubject,
    emailBody: text(formData, "emailBody", 4000) || DEFAULT_TEMPLATES.emailBody,
  });
  revalidatePath("/crm/prospeccion", "layout");
}
