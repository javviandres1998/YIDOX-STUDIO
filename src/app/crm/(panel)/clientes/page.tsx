import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listClients } from "@/lib/sales-db";
import { formatMoney } from "@/lib/quote";
import { Avatar, EmptyState, PageHeader, timeAgo } from "@/components/crm/ui";

export const metadata = { title: "Clientes" };

const FILTERS = [
  { id: "todos", label: "Todos" },
  { id: "clientes", label: "Clientes" },
  { id: "potenciales", label: "Potenciales" },
] as const;

export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ q?: string; ver?: string }> }) {
  await requireUser();
  const { q, ver } = await searchParams;
  const search = q?.trim().slice(0, 80) ?? "";
  const filter = FILTERS.find((item) => item.id === ver)?.id ?? "todos";
  const clients = await listClients(search, filter);

  const tab = (active: boolean) =>
    `rounded-full px-3.5 py-1.5 text-sm transition-colors ${active ? "bg-crm-text text-crm-bg" : "text-crm-muted hover:bg-crm-text/5 hover:text-crm-text"}`;

  return (
    <>
      <PageHeader
        eyebrow="Ventas"
        title="Clientes"
        description="Cada empresa con su contacto y todo su historial. «Cliente» es quien ya te ha comprado algo; «potencial», quien aún no."
        actions={
          <Link href="/crm/clientes/nuevo" className="crm-btn-primary">
            + Nuevo cliente
          </Link>
        }
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <nav className="flex gap-1" aria-label="Filtrar">
          {FILTERS.map((item) => (
            <Link
              key={item.id}
              href={`/crm/clientes?ver=${item.id}${search ? `&q=${encodeURIComponent(search)}` : ""}`}
              className={tab(filter === item.id)}
              aria-current={filter === item.id ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <form className="w-full sm:w-72" role="search">
          <input type="hidden" name="ver" value={filter} />
          <input name="q" defaultValue={search} placeholder="Buscar empresa, persona, email, teléfono…" className="crm-input" aria-label="Buscar clientes" />
        </form>
      </div>

      {clients.length === 0 ? (
        <EmptyState>
          {search ? "Nadie coincide con la búsqueda." : "Aún no hay clientes. Los que escriban desde la web aparecerán aquí solos."}
        </EmptyState>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-crm-line bg-crm-surface shadow-[var(--crm-shadow)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-crm-line bg-crm-sunken text-xs text-crm-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Empresa</th>
                <th className="hidden px-5 py-3 font-medium lg:table-cell">Sector</th>
                <th className="hidden px-5 py-3 text-right font-medium md:table-cell">En juego</th>
                <th className="hidden px-5 py-3 text-right font-medium sm:table-cell">Comprado</th>
                <th className="hidden px-5 py-3 text-right font-medium md:table-cell">Último movimiento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-line">
              {clients.map((client) => (
                <tr key={client.id} className="group relative transition-colors hover:bg-crm-sunken">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar name={client.name} size="sm" />
                      <div className="min-w-0">
                        <Link href={`/crm/clientes/${client.id}`} className="block truncate font-medium after:absolute after:inset-0 group-hover:text-crm-link">
                          {client.name}
                        </Link>
                        <p className="truncate text-crm-muted">
                          {[client.contact_name !== client.name ? client.contact_name : null, client.city].filter(Boolean).join(" · ") ||
                            client.email ||
                            "—"}
                        </p>
                      </div>
                      {client.won_value > 0 || client.won_monthly > 0 ? (
                        <span className="crm-pill ml-auto hidden bg-brand-teal/15 text-crm-positive ring-1 ring-inset ring-brand-teal/40 sm:inline-flex">
                          Cliente
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="hidden px-5 py-3.5 text-crm-muted lg:table-cell">{client.sector || "—"}</td>
                  <td className="hidden px-5 py-3.5 text-right tabular-nums md:table-cell">
                    {client.open_count > 0 ? (
                      <>
                        {formatMoney(client.open_value)}
                        <span className="block text-xs text-crm-muted">{client.open_count} abierta(s)</span>
                      </>
                    ) : (
                      <span className="text-crm-muted">—</span>
                    )}
                  </td>
                  <td className="hidden px-5 py-3.5 text-right tabular-nums sm:table-cell">
                    {client.won_value > 0 ? formatMoney(client.won_value) : <span className="text-crm-muted">—</span>}
                    {client.won_monthly > 0 && <span className="block text-xs text-crm-muted">+{formatMoney(client.won_monthly)}/mes</span>}
                  </td>
                  <td className="hidden px-5 py-3.5 text-right text-crm-muted md:table-cell">{timeAgo(client.last_activity ?? client.updated_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
