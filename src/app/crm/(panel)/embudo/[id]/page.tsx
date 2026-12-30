import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getActivities, getClient, getOpportunity } from "@/lib/sales-db";
import { LEAD_SOURCES, LEAD_STATUSES, leadSource } from "@/data/crm";
import { INTEREST_OPTIONS } from "@/data/pricing";
import { computeTotals, formatMoney, type QuoteLine } from "@/lib/quote";
import { deleteLeadAction, updateLeadStatusAction, updateOpportunityAction } from "@/app/crm/actions";
import { Avatar, LeadStatusPill, PageHeader, Panel, QuoteStatusPill, formatDate, formatDateTime } from "@/components/crm/ui";
import { ActivityFeed, ActivityForm } from "@/components/crm/Activity";
import { ConfirmButton } from "@/components/crm/ConfirmButton";

export const metadata = { title: "Oportunidad" };

export default async function OpportunityPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const leadId = Number(id);
  if (!Number.isInteger(leadId)) notFound();

  const lead = await getOpportunity(leadId);
  if (!lead) notFound();
  const db = await getDb();
  const visitPostId = /^post-(\d+)$/.exec(lead.visit_campaign ?? "")?.[1];
  const visitPost = visitPostId
    ? await db.prepare("SELECT title FROM posts WHERE id = ?").bind(Number(visitPostId)).first<{ title: string }>()
    : null;
  const [client, activities, quotes] = await Promise.all([
    getClient(lead.client_id),
    getActivities(lead.client_id, leadId),
    db
      .prepare("SELECT id, title, status, items, discount_type, discount_value, updated_at FROM quotes WHERE lead_id = ? ORDER BY updated_at DESC")
      .bind(leadId)
      .all<{ id: number; title: string; status: string; items: string; discount_type: "pct" | "eur"; discount_value: number; updated_at: string }>(),
  ]);
  if (!client) notFound();

  const interest = INTEREST_OPTIONS.find((option) => option.value === (lead.interest ?? ""))?.label;
  const whatsapp = client.phone ? `https://wa.me/${client.phone.replace(/\D/g, "").replace(/^(?!34)(\d{9})$/, "34$1")}` : null;

  return (
    <>
      <PageHeader
        back={{ href: "/crm/embudo", label: "Embudo" }}
        eyebrow={
          <span className="flex items-center gap-2 normal-case tracking-normal">
            <LeadStatusPill status={lead.status} />
            <span className="text-crm-muted">
              {leadSource(lead.source)} · {formatDate(lead.created_at)}
            </span>
            {lead.visit_source ? (
              <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-xs font-semibold text-crm-text ring-1 ring-inset ring-indigo-500/25">
                Llegó desde {lead.visit_source}
                {visitPost ? ` · post «${visitPost.title.slice(0, 50)}»` : ""}
              </span>
            ) : null}
            {lead.lang && lead.lang !== "es" && (
              <span className="rounded-full bg-sky-500/10 px-2 py-0.5 text-xs font-semibold text-crm-link ring-1 ring-inset ring-sky-500/25">
                Web en {lead.lang === "en" ? "inglés" : "catalán"}: contéstale en su idioma
              </span>
            )}
          </span>
        }
        title={lead.title || "Oportunidad sin título"}
        description={
          <>
            De{" "}
            <Link href={`/crm/clientes/${client.id}`} className="font-medium text-crm-link hover:underline">
              {client.name}
            </Link>
            {lead.value_once > 0 && (
              <>
                {" "}
                · <strong className="font-medium text-crm-text">{formatMoney(lead.value_once)}</strong>
                {lead.value_monthly > 0 && ` + ${formatMoney(lead.value_monthly)}/mes`}
              </>
            )}
          </>
        }
        actions={
          <Link href={`/crm/presupuestos/nuevo?lead=${lead.id}`} className="crm-btn-primary">
            Hacer presupuesto
          </Link>
        }
      />

      {/* Fases: un clic para avanzar */}
      <form action={updateLeadStatusAction} className="mb-8 flex flex-wrap gap-1.5 rounded-2xl border border-crm-line bg-crm-surface p-1.5">
        <input type="hidden" name="id" value={lead.id} />
        {LEAD_STATUSES.map((status) => {
          const active = lead.status === status.id;
          return (
            <button
              key={status.id}
              name="status"
              value={status.id}
              aria-pressed={active}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors ${
                active ? `${status.className} font-semibold ring-1 ring-inset` : "text-crm-muted hover:bg-crm-sunken hover:text-crm-text"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} aria-hidden="true" />
              {status.label}
            </button>
          );
        })}
      </form>
      {lead.status === "perdido" && lead.lost_reason && (
        <p className="-mt-5 mb-8 text-sm text-crm-muted">
          Motivo: <span className="text-crm-text">{lead.lost_reason}</span>
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 [&>*]:min-w-0">
        <div className="flex flex-col gap-6 lg:col-span-2">
          {(lead.message || interest) && (
            <Panel title="Qué necesita">
              {lead.message && <p className="whitespace-pre-line leading-relaxed text-crm-text">{lead.message}</p>}
              {interest && (
                <p className="mt-4 text-sm">
                  <span className="text-crm-muted">Marcó en la web:</span> <strong className="font-medium">{interest}</strong>
                </p>
              )}
            </Panel>
          )}

          <Panel title="Historial">
            <ActivityForm clientId={client.id} leadId={lead.id} />
            <div className="mt-8">
              <ActivityFeed items={activities} />
            </div>
          </Panel>
        </div>

        <aside className="flex flex-col gap-6">
          <Panel title="Datos de la venta">
            <form action={updateOpportunityAction} className="flex flex-col gap-4">
              <input type="hidden" name="id" value={lead.id} />
              <label>
                <span className="crm-label">Título</span>
                <input name="title" defaultValue={lead.title ?? ""} placeholder="Ej.: Web + CRM" className="crm-input" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label>
                  <span className="crm-label">Pago único (€)</span>
                  <input name="value_once" type="number" min="0" step="0.01" defaultValue={lead.value_once || ""} className="crm-input tabular-nums" />
                </label>
                <label>
                  <span className="crm-label">Cuota (€/mes)</span>
                  <input name="value_monthly" type="number" min="0" step="0.01" defaultValue={lead.value_monthly || ""} className="crm-input tabular-nums" />
                </label>
              </div>
              <label>
                <span className="crm-label">Cierre previsto</span>
                <input name="expected_close" type="date" defaultValue={lead.expected_close ?? ""} className="crm-input" />
              </label>
              <label>
                <span className="crm-label">Cómo llegó</span>
                <select name="source" defaultValue={lead.source} className="crm-input">
                  {LEAD_SOURCES.map((source) => (
                    <option key={source.id} value={source.id}>
                      {source.label}
                    </option>
                  ))}
                </select>
              </label>
              <p className="text-xs text-crm-muted">Al guardar un presupuesto, el valor se actualiza solo.</p>
              <div>
                <button className="crm-btn">Guardar</button>
              </div>
            </form>
          </Panel>

          <Panel
            title="Cliente"
            action={
              <Link href={`/crm/clientes/${client.id}`} className="text-sm text-crm-link hover:underline">
                Ver ficha
              </Link>
            }
          >
            <div className="flex items-center gap-3">
              <Avatar name={client.name} />
              <div className="min-w-0">
                <p className="truncate font-medium">{client.name}</p>
                {client.contact_name && client.contact_name !== client.name && <p className="truncate text-sm text-crm-muted">{client.contact_name}</p>}
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2 text-sm">
              {client.email && (
                <a href={`mailto:${client.email}`} className="truncate text-crm-link hover:underline">
                  {client.email}
                </a>
              )}
              {client.phone && (
                <span className="flex gap-3">
                  <a href={`tel:${client.phone}`} className="text-crm-link hover:underline">
                    {client.phone}
                  </a>
                  {whatsapp && (
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="text-crm-positive hover:underline">
                      WhatsApp
                    </a>
                  )}
                </span>
              )}
            </div>
          </Panel>

          <Panel title="Presupuestos">
            {quotes.results.length === 0 ? (
              <p className="text-sm text-crm-muted">Aún no hay ninguno.</p>
            ) : (
              <ul className="-my-2 divide-y divide-crm-line">
                {quotes.results.map((quote) => {
                  const totals = computeTotals({
                    lines: JSON.parse(quote.items) as QuoteLine[],
                    discountType: quote.discount_type,
                    discountValue: quote.discount_value,
                    includeVat: false,
                  });
                  return (
                    <li key={quote.id}>
                      <Link href={`/crm/presupuestos/${quote.id}`} className="flex items-center gap-3 py-2.5 text-sm hover:text-crm-link">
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

          <form action={deleteLeadAction} className="px-1">
            <input type="hidden" name="id" value={lead.id} />
            <ConfirmButton message="¿Borrar esta oportunidad? Su historial se queda en la ficha del cliente y los presupuestos se conservan.">
              Borrar esta oportunidad
            </ConfirmButton>
            <p className="mt-1 text-xs text-crm-muted">Actualizada {formatDateTime(lead.updated_at)}</p>
          </form>
        </aside>
      </div>
    </>
  );
}
