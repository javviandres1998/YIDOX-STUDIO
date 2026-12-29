import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureSubscriptionPayments, getRecurringSummary, listSubscriptions } from "@/lib/gestion-db";
import { getClientOptions } from "@/lib/sales-db";
import { formatMoney } from "@/lib/quote";
import { createSubscriptionAction } from "@/app/crm/actions";
import { EmptyState, PageHeader, Panel, StatCard } from "@/components/crm/ui";
import { SubscriptionList } from "@/components/crm/Payments";

export const metadata = { title: "Cuotas" };

export default async function SubscriptionsPage() {
  await requireUser();
  await ensureSubscriptionPayments(await getDb());
  const [subscriptions, summary, clients] = await Promise.all([listSubscriptions(), getRecurringSummary(), getClientOptions()]);
  const mrr = summary?.mrr ?? 0;
  const groups = [
    { title: "Activas", items: subscriptions.filter((sub) => sub.status === "activa") },
    { title: "Empiezan al entregar", items: subscriptions.filter((sub) => sub.status === "pendiente") },
    { title: "Pausadas y canceladas", items: subscriptions.filter((sub) => sub.status === "pausada" || sub.status === "cancelada") },
  ].filter((group) => group.items.length > 0);

  return (
    <>
      <PageHeader
        eyebrow="Gestión"
        title="Cuotas"
        description="Los mantenimientos mensuales. El primer año (12 meses) cuenta desde la entrega del proyecto; un mes antes de que acabe te aviso para renovar. Cada mes se crea solo su cobro pendiente."
        actions={
          <a href="#nueva-cuota" className="crm-btn-primary">
            + Nueva cuota
          </a>
        }
      />

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Ingresos fijos al mes" value={formatMoney(mrr)} note={`${summary?.active ?? 0} cuotas activas`} tone="text-crm-positive" />
        <StatCard label="Al año" value={formatMoney(mrr * 12)} note="Si se mantienen todas" />
        <StatCard label="Por arrancar" value={`${formatMoney(summary?.upcoming ?? 0)}/mes`} note="Empiezan al entregar" tone="text-crm-link" />
        <StatCard
          label="Renovar pronto"
          value={summary?.renewals ?? 0}
          note="Acaban en 30 días o menos"
          tone={(summary?.renewals ?? 0) > 0 ? "text-crm-hot" : "text-crm-text"}
        />
      </div>

      {groups.length === 0 ? (
        <EmptyState>Aún no hay cuotas. Se crean solas al ganar una venta con cuota mensual.</EmptyState>
      ) : (
        <div className="flex flex-col gap-6">
          {groups.map((group) => (
            <Panel key={group.title} title={group.title} flush>
              <SubscriptionList subscriptions={group.items} showClient />
            </Panel>
          ))}
        </div>
      )}

      <details id="nueva-cuota" className="crm-card mt-8 max-w-3xl">
        <summary className="cursor-pointer font-heading text-lg font-medium">+ Nueva cuota a mano</summary>
        {clients.length === 0 ? (
          <p className="mt-4 text-sm text-crm-muted">Primero crea el cliente.</p>
        ) : (
          <form action={createSubscriptionAction} className="mt-5 grid gap-4 sm:grid-cols-2">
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
              <input name="name" required placeholder="Ej.: Mantenimiento web" className="crm-input" />
            </label>
            <label>
              <span className="crm-label">Importe (€/mes, sin IVA)</span>
              <input name="amount" type="number" min="1" step="0.01" required className="crm-input" />
            </label>
            <label>
              <span className="crm-label">Empieza el (vacío = cuando lo actives)</span>
              <input name="start_date" type="date" className="crm-input" />
            </label>
            <div className="sm:col-span-2">
              <button className="crm-btn-primary">Crear cuota</button>
            </div>
          </form>
        )}
      </details>
    </>
  );
}
