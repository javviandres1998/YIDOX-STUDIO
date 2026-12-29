import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureSubscriptionPayments, getMoneySummary, listPayments } from "@/lib/gestion-db";
import { getClientOptions } from "@/lib/sales-db";
import { PAYMENT_KINDS } from "@/data/gestion";
import { formatMoney } from "@/lib/quote";
import { todayInSpain } from "@/lib/seasons";
import { createPaymentAction } from "@/app/crm/actions";
import { EmptyState, PageHeader, Panel, StatCard } from "@/components/crm/ui";
import { PaymentList } from "@/components/crm/Payments";

export const metadata = { title: "Cobros" };

const VIEWS = [
  { id: "pendientes", label: "Pendientes" },
  { id: "vencidos", label: "Vencidos" },
  { id: "cobrados", label: "Cobrados" },
] as const;

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  await requireUser();
  await ensureSubscriptionPayments(await getDb());
  const { ver } = await searchParams;
  const view = VIEWS.find((item) => item.id === ver)?.id ?? "pendientes";
  const [payments, summary, clients] = await Promise.all([listPayments(view), getMoneySummary(), getClientOptions()]);
  const total = payments.reduce((sum, payment) => sum + payment.amount, 0);

  const tab = (active: boolean) =>
    `rounded-full px-3.5 py-1.5 text-sm transition-colors ${active ? "bg-crm-text text-crm-bg" : "text-crm-muted hover:bg-crm-text/5 hover:text-crm-text"}`;

  return (
    <>
      <PageHeader
        eyebrow="Gestión"
        title="Cobros"
        description="Lo que te tienen que pagar y lo que ya has cobrado (importes sin IVA). Las facturas las sigues emitiendo con tu programa o tu gestoría: aquí apuntas su número y guardas el PDF."
        actions={
          <a href="#nuevo-cobro" className="crm-btn-primary">
            + Nuevo cobro
          </a>
        }
      />

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Vencido"
          value={formatMoney(summary?.overdue ?? 0)}
          note={`${summary?.overdue_count ?? 0} cobro(s) sin pagar a tiempo`}
          tone={(summary?.overdue ?? 0) > 0 ? "text-crm-hot" : "text-crm-text"}
          href="/crm/cobros?ver=vencidos"
        />
        <StatCard label="Pendiente total" value={formatMoney(summary?.pending ?? 0)} note="Incluye lo que aún no vence" href="/crm/cobros" />
        <StatCard label="Próximos 30 días" value={formatMoney(summary?.next30 ?? 0)} note="Previsión de entradas" tone="text-crm-link" />
        <StatCard label="Cobrado este mes" value={formatMoney(summary?.paid_month ?? 0)} note="Desde el día 1" tone="text-crm-positive" href="/crm/cobros?ver=cobrados" />
      </div>

      <nav className="mb-4 flex flex-wrap gap-1" aria-label="Filtrar cobros">
        {VIEWS.map((item) => (
          <Link key={item.id} href={`/crm/cobros?ver=${item.id}`} className={tab(view === item.id)} aria-current={view === item.id ? "page" : undefined}>
            {item.label}
          </Link>
        ))}
      </nav>

      {payments.length === 0 ? (
        <EmptyState>
          {view === "vencidos" ? "Nada vencido. Todo al día." : view === "cobrados" ? "Aún no has marcado ningún cobro." : "No hay cobros pendientes."}
        </EmptyState>
      ) : (
        <Panel flush title={`${payments.length} cobro(s)`} action={<span className="text-sm font-medium tabular-nums">{formatMoney(total)}</span>}>
          <PaymentList payments={payments} showClient />
        </Panel>
      )}

      <details id="nuevo-cobro" className="crm-card mt-8 max-w-3xl">
        <summary className="cursor-pointer font-heading text-lg font-medium">+ Nuevo cobro a mano</summary>
        {clients.length === 0 ? (
          <p className="mt-4 text-sm text-crm-muted">Primero crea el cliente.</p>
        ) : (
          <form action={createPaymentAction} className="mt-5 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="crm-label">Cliente</span>
              <select name="clientId" required className="crm-input">
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="crm-label">Concepto</span>
              <input name="concept" required placeholder="Ej.: Cambios extra en la web" className="crm-input" />
            </label>
            <label>
              <span className="crm-label">Importe (€, sin IVA)</span>
              <input name="amount" type="number" min="0.01" step="0.01" required className="crm-input" />
            </label>
            <label>
              <span className="crm-label">Vence el</span>
              <input name="due_date" type="date" defaultValue={todayInSpain()} className="crm-input" />
            </label>
            <label>
              <span className="crm-label">Tipo</span>
              <select name="kind" defaultValue="otro" className="crm-input">
                {PAYMENT_KINDS.map((kind) => (
                  <option key={kind.id} value={kind.id}>
                    {kind.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-end">
              <button className="crm-btn-primary">Crear cobro</button>
            </div>
          </form>
        )}
      </details>
    </>
  );
}
