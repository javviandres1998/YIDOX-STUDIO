import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getActivities, getClient, getClientOpportunities } from "@/lib/sales-db";
import { LEAD_SOURCES, OPEN_STATUSES } from "@/data/crm";
import { computeTotals, formatMoney, type QuoteLine } from "@/lib/quote";
import {
  createOpportunityAction,
  createPaymentAction,
  createProjectAction,
  createSubscriptionAction,
  deleteClientAction,
  deleteFileAction,
  updateClientAction,
} from "@/app/crm/actions";
import { getClientFiles, getClientProjects, getPaymentsFor, getSubscriptionsFor } from "@/lib/gestion-db";
import { projectPhase } from "@/data/gestion";
import { todayInSpain } from "@/lib/seasons";
import { PaymentList, SubscriptionList } from "@/components/crm/Payments";
import { FileUpload } from "@/components/crm/FileUpload";
import { ClientAccess, type AccessRow } from "@/components/crm/ClientAccess";
import { RequestReview } from "@/components/crm/RequestReview";
import { getLastReviewRequest } from "@/lib/reviews";
import { Avatar, LeadStatusPill, PageHeader, Panel, Pill, Progress, QuoteStatusPill, StatCard, formatDate, shortDate } from "@/components/crm/ui";
import { ActivityFeed, ActivityForm } from "@/components/crm/Activity";
import { ClientFields } from "@/components/crm/ClientFields";
import { ConfirmButton } from "@/components/crm/ConfirmButton";

export const metadata = { title: "Cliente" };

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const clientId = Number(id);
  if (!Number.isInteger(clientId)) notFound();

  const client = await getClient(clientId);
  if (!client) notFound();
  const db = await getDb();
  const [opportunities, activities, quotes, projects, subscriptions, payments, files, access, lastReview] = await Promise.all([
    getClientOpportunities(clientId),
    getActivities(clientId),
    db
      .prepare(
        `SELECT q.id, q.title, q.status, q.items, q.discount_type, q.discount_value, q.updated_at
         FROM quotes q JOIN leads l ON l.id = q.lead_id WHERE l.client_id = ? ORDER BY q.updated_at DESC`
      )
      .bind(clientId)
      .all<{ id: number; title: string; status: string; items: string; discount_type: "pct" | "eur"; discount_value: number; updated_at: string }>(),
    getClientProjects(clientId),
    getSubscriptionsFor("client_id", clientId),
    getPaymentsFor("client_id", clientId),
    getClientFiles(clientId),
    db
      .prepare(
        "SELECT id, kind, label, url, username, secret_enc IS NOT NULL AS has_secret, notes FROM client_access WHERE client_id = ? ORDER BY kind, label"
      )
      .bind(clientId)
      .all<AccessRow>(),
    getLastReviewRequest(clientId),
  ]);

  const open = opportunities.filter((item) => (OPEN_STATUSES as readonly string[]).includes(item.status));
  const won = opportunities.filter((item) => item.status === "ganado");
  const wonOnce = won.reduce((sum, item) => sum + item.value_once, 0);
  const activeMonthly = subscriptions.filter((sub) => sub.status === "activa").reduce((sum, sub) => sum + sub.amount, 0);
  const today = todayInSpain();
  const pendingPayments = payments.filter((payment) => payment.status === "pendiente");
  const overdue = pendingPayments.filter((payment) => payment.due_date < today).reduce((sum, payment) => sum + payment.amount, 0);
  const documents = files.filter((file) => !file.payment_id);
  const openValue = open.reduce((sum, item) => sum + item.value_once, 0);
  const whatsapp = client.phone ? `https://wa.me/${client.phone.replace(/\D/g, "").replace(/^(?!34)(\d{9})$/, "34$1")}` : null;
  const website = client.website ? (client.website.startsWith("http") ? client.website : `https://${client.website}`) : null;

  return (
    <>
      <PageHeader
        back={{ href: "/crm/clientes", label: "Clientes" }}
        title={
          <span className="flex items-center gap-4">
            <Avatar name={client.name} size="lg" />
            <span className="min-w-0">
              <span className="block truncate">{client.name}</span>
              <span className="mt-1 block text-sm font-normal text-crm-muted">
                {[client.contact_name !== client.name ? client.contact_name : null, client.sector, client.city].filter(Boolean).join(" · ") ||
                  `Desde ${formatDate(client.created_at)}`}
              </span>
            </span>
          </span>
        }
        actions={
          <>
            {client.phone && (
              <a href={`tel:${client.phone}`} className="crm-btn">
                Llamar
              </a>
            )}
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="crm-btn">
                WhatsApp
              </a>
            )}
            {client.email && (
              <a href={`mailto:${client.email}`} className="crm-btn">
                Email
              </a>
            )}
            <Link href={open[0] ? `/crm/presupuestos/nuevo?lead=${open[0].id}` : "#nueva-oportunidad"} className="crm-btn-primary">
              {open[0] ? "Hacer presupuesto" : "+ Oportunidad"}
            </Link>
          </>
        }
      />

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Comprado" value={formatMoney(wonOnce)} note={`${won.length} proyecto(s) ganado(s)`} tone="text-crm-positive" />
        <StatCard
          label="Cuotas activas"
          value={`${formatMoney(activeMonthly)}/mes`}
          note={subscriptions.some((sub) => sub.status === "pendiente") ? "Hay una por arrancar" : `${subscriptions.filter((sub) => sub.status === "activa").length} activa(s)`}
        />
        <StatCard label="En juego" value={formatMoney(openValue)} note={`${open.length} oportunidad(es) abierta(s)`} />
        <StatCard
          label="Por cobrar"
          value={formatMoney(pendingPayments.reduce((sum, payment) => sum + payment.amount, 0))}
          note={overdue > 0 ? `${formatMoney(overdue)} vencido` : "Nada vencido"}
          tone={overdue > 0 ? "text-crm-hot" : "text-crm-text"}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 [&>*]:min-w-0">
        <div className="flex flex-col gap-6 lg:col-span-2">
          {client.notes && (
            <div className="rounded-2xl border border-amber-400/40 bg-amber-400/10 px-5 py-4 text-sm leading-relaxed text-crm-text">
              <p className="crm-eyebrow mb-1 !text-crm-warn">A tener en cuenta</p>
              <p className="whitespace-pre-line">{client.notes}</p>
            </div>
          )}
          <Panel title="Cobros" flush>
            <PaymentList payments={payments} empty="Sin cobros todavía. Se crean solos al ganar una venta." />
            <details className="border-t border-crm-line px-6 py-4">
              <summary className="cursor-pointer text-sm font-medium text-crm-link">+ Nuevo cobro</summary>
              <form action={createPaymentAction} className="mt-4 grid gap-3 sm:grid-cols-4">
                <input type="hidden" name="clientId" value={client.id} />
                <input name="concept" required placeholder="Concepto" className="crm-input sm:col-span-2" aria-label="Concepto" />
                <input name="amount" type="number" min="0.01" step="0.01" required placeholder="Importe €" className="crm-input" aria-label="Importe" />
                <input name="due_date" type="date" defaultValue={today} className="crm-input" aria-label="Vence el" />
                {projects.length > 0 && (
                  <select name="projectId" className="crm-input sm:col-span-2" aria-label="Proyecto">
                    <option value="">Sin proyecto</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                )}
                <div className="sm:col-span-2">
                  <button className="crm-btn">Crear cobro</button>
                </div>
              </form>
            </details>
          </Panel>

          <Panel title="Historial">
            <ActivityForm clientId={client.id} leadId={open[0]?.id} />
            <div className="mt-8">
              <ActivityFeed items={activities} showLead />
            </div>
          </Panel>
        </div>

        <aside className="flex flex-col gap-6">
          <Panel title="Proyectos" flush>
            {projects.length === 0 ? (
              <p className="px-6 py-4 text-sm text-crm-muted">Ninguno todavía.</p>
            ) : (
              <ul className="divide-y divide-crm-line">
                {projects.map((project) => {
                  const phase = projectPhase(project.phase);
                  return (
                    <li key={project.id}>
                      <Link href={`/crm/proyectos/${project.id}`} className="block px-6 py-3.5 transition-colors hover:bg-crm-sunken">
                        <div className="flex items-center justify-between gap-3">
                          <span className="truncate text-sm font-medium">{project.name}</span>
                          <Pill label={phase.label} className={phase.className} dot={phase.dot} />
                        </div>
                        <div className="mt-2">
                          <Progress done={project.tasks_done} total={project.tasks_total} />
                        </div>
                        {project.due_date && project.phase !== "entregado" && (
                          <p className={`mt-1 text-xs ${project.due_date < today ? "font-semibold text-crm-hot" : "text-crm-muted"}`}>Entrega: {shortDate(project.due_date)}</p>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
            <details className="border-t border-crm-line px-6 py-4">
              <summary className="cursor-pointer text-sm font-medium text-crm-link">+ Nuevo proyecto</summary>
              <form action={createProjectAction} className="mt-4 flex flex-col gap-3">
                <input type="hidden" name="clientId" value={client.id} />
                <input name="name" required placeholder="Nombre del proyecto" className="crm-input" aria-label="Nombre del proyecto" />
                <select name="pack" defaultValue="otro" className="crm-input" aria-label="Lista de tareas">
                  <option value="web">Tareas de Web + SEO local</option>
                  <option value="web-crm">Tareas de Web + CRM</option>
                  <option value="completo">Tareas del pack completo</option>
                  <option value="otro">Tareas genéricas</option>
                </select>
                <input name="due_date" type="date" className="crm-input" aria-label="Fecha de entrega" />
                <div>
                  <button className="crm-btn">Crear</button>
                </div>
              </form>
            </details>
          </Panel>

          <Panel title="Cuotas" flush>
            <SubscriptionList subscriptions={subscriptions} />
            <details className="border-t border-crm-line px-6 py-4">
              <summary className="cursor-pointer text-sm font-medium text-crm-link">+ Nueva cuota</summary>
              <form action={createSubscriptionAction} className="mt-4 flex flex-col gap-3">
                <input type="hidden" name="clientId" value={client.id} />
                <input name="name" required placeholder="Ej.: Mantenimiento web" className="crm-input" aria-label="Concepto" />
                <input name="amount" type="number" min="1" step="0.01" required placeholder="€/mes" className="crm-input" aria-label="Importe mensual" />
                <label className="text-xs text-crm-muted">
                  Empieza el (vacío = la activas tú)
                  <input name="start_date" type="date" className="crm-input mt-1" />
                </label>
                <div>
                  <button className="crm-btn">Crear</button>
                </div>
              </form>
            </details>
          </Panel>

          <Panel title="Oportunidades" flush>
            {opportunities.length === 0 ? (
              <p className="px-6 py-4 text-sm text-crm-muted">Ninguna todavía.</p>
            ) : (
              <ul className="divide-y divide-crm-line">
                {opportunities.map((item) => (
                  <li key={item.id}>
                    <Link href={`/crm/embudo/${item.id}`} className="block px-6 py-3.5 transition-colors hover:bg-crm-sunken">
                      <div className="flex items-center justify-between gap-3">
                        <span className="truncate text-sm font-medium">{item.title || "Sin título"}</span>
                        <LeadStatusPill status={item.status} />
                      </div>
                      <p className="mt-1 text-xs tabular-nums text-crm-muted">
                        {item.value_once > 0 ? formatMoney(item.value_once) : "Sin valor"}
                        {item.value_monthly > 0 && ` + ${formatMoney(item.value_monthly)}/mes`} · {formatDate(item.created_at)}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <details id="nueva-oportunidad" className="border-t border-crm-line px-6 py-4">
              <summary className="cursor-pointer text-sm font-medium text-crm-link">+ Nueva oportunidad</summary>
              <form action={createOpportunityAction} className="mt-4 flex flex-col gap-3">
                <input type="hidden" name="clientId" value={client.id} />
                <input name="title" required placeholder="Título, ej.: Agente de WhatsApp" className="crm-input" />
                <textarea name="message" rows={2} placeholder="Qué necesita" className="crm-input" />
                <div className="grid grid-cols-2 gap-3">
                  <input name="value_once" type="number" min="0" step="0.01" placeholder="Pago único €" className="crm-input" aria-label="Pago único en euros" />
                  <input name="value_monthly" type="number" min="0" step="0.01" placeholder="€/mes" className="crm-input" aria-label="Cuota mensual en euros" />
                </div>
                <select name="source" defaultValue="recomendacion" className="crm-input" aria-label="Cómo llegó">
                  {LEAD_SOURCES.map((source) => (
                    <option key={source.id} value={source.id}>
                      {source.label}
                    </option>
                  ))}
                </select>
                <div>
                  <button className="crm-btn">Crear</button>
                </div>
              </form>
            </details>
          </Panel>

          <Panel title="Presupuestos" flush>
            {quotes.results.length === 0 ? (
              <p className="px-6 py-4 text-sm text-crm-muted">Ninguno todavía.</p>
            ) : (
              <ul className="divide-y divide-crm-line">
                {quotes.results.map((quote) => {
                  const totals = computeTotals({
                    lines: JSON.parse(quote.items) as QuoteLine[],
                    discountType: quote.discount_type,
                    discountValue: quote.discount_value,
                    includeVat: false,
                  });
                  return (
                    <li key={quote.id}>
                      <Link href={`/crm/presupuestos/${quote.id}`} className="flex items-center gap-3 px-6 py-3 text-sm transition-colors hover:bg-crm-sunken">
                        <span className="min-w-0 flex-1 truncate font-medium">{quote.title}</span>
                        <span className="tabular-nums">{formatMoney(totals.oneTimeNet)}</span>
                        <QuoteStatusPill status={quote.status} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          {(projects.some((project) => project.phase === "entregado") || lastReview) && (
            <Panel title="Opinión">
              <RequestReview clientId={client.id} hasEmail={Boolean(client.email)} hasPhone={Boolean(client.phone)} last={lastReview} />
            </Panel>
          )}

          <Panel title="Accesos">
            <ClientAccess clientId={client.id} items={access.results} />
          </Panel>

          <Panel
            title="Documentos"
            action={
              <span className="flex items-center gap-3">
                <FileUpload clientId={client.id} kind="contrato" label="Contrato" compact />
                <FileUpload clientId={client.id} kind="documento" label="Documento" compact />
              </span>
            }
          >
            {documents.length === 0 ? (
              <p className="text-sm text-crm-muted">Contrato firmado, briefing, logos… en PDF o imagen (máx. 10 MB). Las facturas van en cada cobro.</p>
            ) : (
              <ul className="flex flex-col gap-2 text-sm">
                {documents.map((file) => (
                  <li key={file.id} className="flex items-center gap-3">
                    <a href={`/crm/archivos/${file.id}`} target="_blank" rel="noopener" className="min-w-0 flex-1 truncate text-crm-link hover:underline">
                      {file.name}
                    </a>
                    {file.kind === "contrato" && <Pill label="Contrato" className="bg-crm-sunken text-crm-link ring-crm-line" />}
                    <span className="text-xs text-crm-muted">{shortDate(file.created_at)}</span>
                    <form action={deleteFileAction}>
                      <input type="hidden" name="id" value={file.id} />
                      <button className="text-xs text-crm-muted hover:text-crm-hot">Borrar</button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Datos">
            <dl className="flex flex-col gap-3 text-sm">
              {[
                ["Contacto", client.contact_name],
                ["Email", client.email],
                ["Teléfono", client.phone],
                ["Población", client.city],
                ["Sector", client.sector],
              ].map(([label, value]) =>
                value ? (
                  <div key={label} className="flex justify-between gap-4">
                    <dt className="text-crm-muted">{label}</dt>
                    <dd className="truncate text-right">{value}</dd>
                  </div>
                ) : null
              )}
              {website && (
                <div className="flex justify-between gap-4">
                  <dt className="text-crm-muted">Web</dt>
                  <dd className="truncate text-right">
                    <a href={website} target="_blank" rel="noopener noreferrer" className="text-crm-link hover:underline">
                      {client.website}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
            <details className="mt-5 border-t border-crm-line pt-4">
              <summary className="cursor-pointer text-sm font-medium text-crm-link">Editar datos</summary>
              <form action={updateClientAction} className="mt-4 flex flex-col gap-4">
                <input type="hidden" name="id" value={client.id} />
                <ClientFields client={client} />
                <div>
                  <button className="crm-btn">Guardar cambios</button>
                </div>
              </form>
            </details>
          </Panel>

          <form action={deleteClientAction} className="px-1">
            <input type="hidden" name="id" value={client.id} />
            <ConfirmButton message="¿Borrar este cliente con sus oportunidades, proyectos, cuotas, cobros, archivos e historial? Los presupuestos se conservan. No se puede deshacer.">
              Borrar cliente
            </ConfirmButton>
          </form>
        </aside>
      </div>
    </>
  );
}
