import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getQuote } from "@/lib/quotes-db";
import { QuotePresentation } from "@/components/crm/QuotePresentation";
import { PrintToolbar } from "@/components/crm/PrintToolbar";

export const metadata = { title: "Propuesta" };

/** Vista limpia del presupuesto, sin menús del CRM: para enseñarla o guardarla en PDF. */
export default async function PresentQuotePage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const quote = await getQuote(Number(id));
  if (!quote) notFound();
  const date = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${quote.createdAt.replace(" ", "T")}Z`)
  );

  return (
    <div className="min-h-screen bg-brand-paper py-10 print:bg-white print:py-0">
      <PrintToolbar backHref={`/crm/presupuestos/${quote.id}`} fileName={`Propuesta Yidox ${quote.id} - ${quote.clientCompany || quote.clientName || quote.title}`} />
      <div className="mx-auto max-w-3xl overflow-hidden rounded-[2rem] shadow-2xl shadow-brand-indigo/10 print:rounded-none print:shadow-none">
        <QuotePresentation quote={quote} date={date} number={quote.id} />
      </div>
    </div>
  );
}
