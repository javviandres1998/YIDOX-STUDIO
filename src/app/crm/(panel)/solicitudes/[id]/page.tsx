import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { LEAD_STATUSES } from "@/data/crm";
import { INTEREST_OPTIONS } from "@/data/pricing";
import { computeTotals, formatMoney, type QuoteLine } from "@/lib/quote";
import { addLeadNoteAction, deleteLeadAction, updateLeadStatusAction } from "@/app/crm/actions";
import { PageHeader, QuoteStatusPill, formatDateTime } from "@/components/crm/ui";
import { ConfirmButton } from "@/components/crm/ConfirmButton";

export const metadata = { title: "Solicitud" };

type Lead = {
  id: number;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  interest: string | null;
  message: string | null;
  source: string;
  status: string;
  created_at: string;
};

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const leadId = Number(id);
  if (!Number.isInteger(leadId)) notFound();

  const db = await getDb();
  const lead = await db.prepare("SELECT * FROM leads WHERE id = ?").bind(leadId).first<Lead>();
  if (!lead) notFound();

  const [notes, quotes] = await Promise.all([
    db
      .prepare("SELECT id, body, author, created_at FROM lead_notes WHERE lead_id = ? ORDER BY created_at DESC")
      .bind(leadId)
      .all<{ id: number; body: string; author: string | null; created_at: string }>(),
    db
      .prepare("SELECT id, title, status, items, discount_type, discount_value, updated_at FROM quotes WHERE lead_id = ? ORDER BY updated_at DESC")
      .bind(leadId)
      .all<{ id: number; title: string; status: string; items: string; discount_type: "pct" | "eur"; discount_value: number; updated_at: string }>(),
  ]);

  const interest = INTEREST_OPTIONS.find((option) => option.value === (lead.interest ?? ""))?.label ?? "Aún no lo sabe";
  const whatsapp = lead.phone ? `https://wa.me/${lead.phone.replace(/\D/g, "").replace(/^(?!34)(\d{9})$/, "34$1")}` : null;

  return (
    <>
      <Link href="/crm/solicitudes" className="text-sm text-brand-muted hover:text-brand-ink">
        ← Solicitudes
      </Link>
      <div className="mt-3">
        <PageHeader
          title={lead.name}
          description={`${lead.company ? `${lead.company} · ` : ""}Llegó el ${formatDateTime(lead.created_at)} por ${lead.source === "web" ? "la web" : lead.source}`}
          actions={
            <Link href={`/crm/presupuestos/nuevo?lead=${lead.id}`} className="crm-btn-primary">
              Hacer presupuesto
            </Link>
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <section className="crm-card">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-brand-muted">Su mensaje</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed">{lead.message || "Sin mensaje."}</p>
            <p className="mt-4 text-sm">
              <span className="text-brand-muted">Le interesa:</span> <strong className="font-medium">{interest}</strong>
            </p>
          </section>

          <section className="crm-card">
            <h2 className="font-heading text-lg font-medium">Notas y seguimiento</h2>
            <form action={addLeadNoteAction} className="mt-4 flex flex-col gap-3">
              <input type="hidden" name="leadId" value={lead.id} />
              <textarea name="body" rows={3} required placeholder="Ej.: Llamado el martes, quiere verlo con su socio. Volver a llamar el lunes." className="crm-input" />
              <div>
                <button className="crm-btn">Añadir nota</button>
              </div>
            </form>
            <ol className="mt-6 flex flex-col gap-4">
              {notes.results.map((note) => (
                <li key={note.id} className="border-l-2 border-brand-teal pl-4">
                  <p className="whitespace-pre-line text-sm leading-relaxed">{note.body}</p>
                  <p className="mt-1 text-xs text-brand-muted">{formatDateTime(note.created_at)}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="crm-card">
            <h2 className="font-heading text-lg font-medium">Presupuestos</h2>
            {quotes.results.length === 0 ? (
              <p className="mt-3 text-sm text-brand-muted">Aún no le has hecho ningún presupuesto.</p>
            ) : (
              <ul className="mt-3 divide-y divide-black/5">
                {quotes.results.map((quote) => {
                  const totals = computeTotals({
                    lines: JSON.parse(quote.items) as QuoteLine[],
                    discountType: quote.discount_type,
                    discountValue: quote.discount_value,
                    includeVat: false,
                  });
                  return (
                    <li key={quote.id}>
                      <Link href={`/crm/presupuestos/${quote.id}`} className="flex items-center gap-4 py-3 hover:text-brand-indigo-deep">
                        <span className="flex-1 font-medium">{quote.title}</span>
                        <span className="text-sm">{formatMoney(totals.oneTimeNet)}</span>
                        <QuoteStatusPill status={quote.status} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-6">
          <section className="crm-card">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-brand-muted">Estado</h2>
            <form action={updateLeadStatusAction} className="mt-3 flex flex-col gap-2">
              <input type="hidden" name="id" value={lead.id} />
              {LEAD_STATUSES.map((status) => (
                <button
                  key={status.id}
                  name="status"
                  value={status.id}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm ring-1 ring-inset transition-colors ${
                    lead.status === status.id ? `${status.className} font-semibold` : "ring-black/10 hover:bg-black/5"
                  }`}
                >
                  {status.label}
                  {lead.status === status.id && <span aria-hidden="true">✓</span>}
                </button>
              ))}
            </form>
          </section>

          <section className="crm-card text-sm">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-brand-muted">Contacto</h2>
            <dl className="mt-3 flex flex-col gap-3">
              {lead.email && (
                <div>
                  <dt className="text-brand-muted">Email</dt>
                  <dd>
                    <a href={`mailto:${lead.email}`} className="font-medium text-brand-indigo-deep hover:underline">
                      {lead.email}
                    </a>
                  </dd>
                </div>
              )}
              {lead.phone && (
                <div>
                  <dt className="text-brand-muted">Teléfono</dt>
                  <dd className="flex gap-3">
                    <a href={`tel:${lead.phone}`} className="font-medium text-brand-indigo-deep hover:underline">
                      {lead.phone}
                    </a>
                    {whatsapp && (
                      <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="text-brand-teal-deep hover:underline">
                        WhatsApp
                      </a>
                    )}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          <form action={deleteLeadAction} className="px-2">
            <input type="hidden" name="id" value={lead.id} />
            <ConfirmButton message="¿Borrar esta solicitud y sus notas? No se puede deshacer.">Borrar esta solicitud</ConfirmButton>
          </form>
        </aside>
      </div>
    </>
  );
}
