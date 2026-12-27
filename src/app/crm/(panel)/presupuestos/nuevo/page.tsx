import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getCatalog, getLeadOptions } from "@/lib/quotes-db";
import type { QuoteData } from "@/lib/quote";
import { PageHeader } from "@/components/crm/ui";
import { QuoteEditor } from "@/components/crm/QuoteEditor";

export const metadata = { title: "Nuevo presupuesto" };

export default async function NewQuotePage({ searchParams }: { searchParams: Promise<{ lead?: string }> }) {
  await requireUser();
  const { lead: leadParam } = await searchParams;
  const db = await getDb();
  const lead = leadParam
    ? await db.prepare("SELECT id, name, company FROM leads WHERE id = ?").bind(Number(leadParam)).first<{ id: number; name: string; company: string | null }>()
    : null;
  const [catalog, leads] = await Promise.all([getCatalog(), getLeadOptions()]);

  const initial: QuoteData = {
    title: lead ? `Propuesta para ${lead.company || lead.name}` : "",
    clientName: lead?.name ?? "",
    clientCompany: lead?.company ?? "",
    leadId: lead?.id ?? null,
    lines: [],
    discountType: "pct",
    discountValue: 0,
    includeVat: true,
    notes: "",
  };

  return (
    <>
      <Link href="/crm/presupuestos" className="text-sm text-brand-muted hover:text-brand-ink">
        ← Presupuestos
      </Link>
      <div className="mt-3">
        <PageHeader title="Nuevo presupuesto" />
      </div>
      <QuoteEditor
        quoteId={null}
        initial={initial}
        catalog={catalog}
        leads={leads}
        date={new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" }).format(new Date())}
      />
    </>
  );
}
