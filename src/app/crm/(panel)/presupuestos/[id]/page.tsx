import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getCatalog, getLeadOptions, getQuote } from "@/lib/quotes-db";
import { QUOTE_STATUSES } from "@/data/crm";
import { deleteQuoteAction, updateQuoteStatusAction } from "@/app/crm/actions";
import { PageHeader } from "@/components/crm/ui";
import { QuoteEditor } from "@/components/crm/QuoteEditor";
import { ConfirmButton } from "@/components/crm/ConfirmButton";

export const metadata = { title: "Presupuesto" };

export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const quote = await getQuote(Number(id));
  if (!quote) notFound();
  const [catalog, leads] = await Promise.all([getCatalog(), getLeadOptions()]);
  const { id: quoteId, status, createdAt, updatedAt, ...data } = quote;

  return (
    <>
      <Link href={data.leadId ? `/crm/solicitudes/${data.leadId}` : "/crm/presupuestos"} className="text-sm text-crm-muted hover:text-crm-text">
        ← {data.leadId ? "Ficha del cliente" : "Presupuestos"}
      </Link>
      <div className="mt-3">
        <PageHeader
          title={`Presupuesto nº ${quoteId}`}
          actions={
            <form action={updateQuoteStatusAction} className="flex flex-wrap gap-1 rounded-full bg-crm-surface p-1 ring-1 ring-crm-line">
              <input type="hidden" name="id" value={quoteId} />
              {QUOTE_STATUSES.map((item) => (
                <button
                  key={item.id}
                  name="status"
                  value={item.id}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${status === item.id ? `${item.className} ring-1 ring-inset` : "text-crm-muted hover:text-crm-text"}`}
                >
                  {item.label}
                </button>
              ))}
            </form>
          }
        />
      </div>
      <QuoteEditor
        key={updatedAt}
        quoteId={quoteId}
        initial={data}
        catalog={catalog}
        leads={leads}
        date={new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${createdAt.replace(" ", "T")}Z`))}
      />
      <form action={deleteQuoteAction} className="mt-10">
        <input type="hidden" name="id" value={quoteId} />
        <ConfirmButton message="¿Borrar este presupuesto? No se puede deshacer.">Borrar presupuesto</ConfirmButton>
      </form>
    </>
  );
}
