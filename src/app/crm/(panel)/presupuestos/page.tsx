import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listQuotes } from "@/lib/quotes-db";
import { computeTotals, formatMoney } from "@/lib/quote";
import { EmptyState, PageHeader, QuoteStatusPill, formatDateTime } from "@/components/crm/ui";

export const metadata = { title: "Presupuestos" };

export default async function QuotesPage() {
  await requireUser();
  const quotes = await listQuotes();

  return (
    <>
      <PageHeader
        title="Presupuestos"
        description="Monta un proyecto a medida delante del cliente, aplica un descuento y enséñaselo en pantalla o en PDF."
        actions={
          <Link href="/crm/presupuestos/nuevo" className="crm-btn-primary">
            + Nuevo presupuesto
          </Link>
        }
      />
      {quotes.length === 0 ? (
        <EmptyState>
          Aún no hay presupuestos.{" "}
          <Link href="/crm/presupuestos/nuevo" className="font-medium text-brand-indigo-deep hover:underline">
            Crea el primero
          </Link>
          .
        </EmptyState>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {quotes.map((quote) => {
            const totals = computeTotals(quote);
            return (
              <li key={quote.id}>
                <Link href={`/crm/presupuestos/${quote.id}`} className="crm-card flex h-full flex-col transition-shadow hover:shadow-lg hover:shadow-brand-indigo/10">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-heading text-lg font-medium leading-snug">{quote.title}</p>
                    <QuoteStatusPill status={quote.status} />
                  </div>
                  <p className="mt-1 text-sm text-brand-muted">
                    {[quote.clientName, quote.clientCompany].filter(Boolean).join(" · ") || "Sin cliente"}
                  </p>
                  <div className="mt-auto flex items-end justify-between pt-6">
                    <p>
                      <span className="font-heading text-2xl">{formatMoney(totals.oneTimeTotal)}</span>
                      {totals.monthlyTotal > 0 && <span className="ml-2 text-sm text-brand-muted">+ {formatMoney(totals.monthlyTotal)}/mes</span>}
                    </p>
                    <p className="text-xs text-brand-muted">{formatDateTime(quote.updatedAt)}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
