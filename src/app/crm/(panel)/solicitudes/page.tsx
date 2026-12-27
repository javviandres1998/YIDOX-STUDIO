import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { LEAD_STATUSES } from "@/data/crm";
import { INTEREST_OPTIONS } from "@/data/pricing";
import { createLeadAction } from "@/app/crm/actions";
import { EmptyState, LeadStatusPill, PageHeader, formatDateTime } from "@/components/crm/ui";

export const metadata = { title: "Solicitudes" };

type LeadRow = {
  id: number;
  name: string;
  email: string;
  company: string | null;
  interest: string | null;
  source: string;
  status: string;
  created_at: string;
};

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ estado?: string; q?: string }> }) {
  await requireUser();
  const { estado, q } = await searchParams;
  const status = LEAD_STATUSES.some((item) => item.id === estado) ? estado : undefined;
  const search = q?.trim().slice(0, 80) ?? "";

  const db = await getDb();
  const conditions: string[] = [];
  const params: string[] = [];
  if (status) {
    conditions.push("status = ?");
    params.push(status);
  }
  if (search) {
    conditions.push("(name LIKE ? OR email LIKE ? OR company LIKE ?)");
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const [{ results }, counts] = await Promise.all([
    db
      .prepare(`SELECT id, name, email, company, interest, source, status, created_at FROM leads ${where} ORDER BY created_at DESC LIMIT 200`)
      .bind(...params)
      .all<LeadRow>(),
    db.prepare("SELECT status, COUNT(*) AS total FROM leads GROUP BY status").all<{ status: string; total: number }>(),
  ]);
  const countOf = (id: string) => counts.results.find((row) => row.status === id)?.total ?? 0;
  const total = counts.results.reduce((sum, row) => sum + row.total, 0);

  const tabClass = (active: boolean) =>
    `rounded-full px-3.5 py-1.5 text-sm transition-colors ${active ? "bg-brand-ink text-brand-paper" : "text-brand-muted hover:bg-black/5 hover:text-brand-ink"}`;

  return (
    <>
      <PageHeader
        title="Solicitudes"
        description="Todo lo que entra por el formulario de la web, más las que apuntes tú a mano (llamadas, WhatsApp, visitas…)."
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1">
          <Link href="/crm/solicitudes" className={tabClass(!status)}>
            Todas <span className="opacity-60">{total}</span>
          </Link>
          {LEAD_STATUSES.map((item) => (
            <Link key={item.id} href={`/crm/solicitudes?estado=${item.id}`} className={tabClass(status === item.id)}>
              {item.label} <span className="opacity-60">{countOf(item.id)}</span>
            </Link>
          ))}
        </div>
        <form className="w-full sm:w-64">
          {status && <input type="hidden" name="estado" value={status} />}
          <input name="q" defaultValue={search} placeholder="Buscar nombre, email o empresa" className="crm-input" />
        </form>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-black/8 bg-white">
        {results.length === 0 ? (
          <div className="p-6">
            <EmptyState>No hay solicitudes con este filtro.</EmptyState>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/5 bg-brand-paper/60 text-xs uppercase tracking-wider text-brand-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Contacto</th>
                <th className="hidden px-5 py-3 font-medium md:table-cell">Le interesa</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="hidden px-5 py-3 text-right font-medium sm:table-cell">Llegó</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {results.map((lead) => (
                <tr key={lead.id} className="group relative hover:bg-brand-mist/50">
                  <td className="px-5 py-3.5">
                    <Link href={`/crm/solicitudes/${lead.id}`} className="font-medium after:absolute after:inset-0 group-hover:text-brand-indigo-deep">
                      {lead.name}
                    </Link>
                    <p className="text-brand-muted">{lead.company || lead.email}</p>
                  </td>
                  <td className="hidden px-5 py-3.5 text-brand-muted md:table-cell">
                    {INTEREST_OPTIONS.find((option) => option.value === (lead.interest ?? ""))?.label.replace(/ \(.*\)$/, "") ?? "—"}
                  </td>
                  <td className="px-5 py-3.5">
                    <LeadStatusPill status={lead.status} />
                  </td>
                  <td className="hidden px-5 py-3.5 text-right text-brand-muted sm:table-cell">
                    {formatDateTime(lead.created_at)}
                    {lead.source !== "web" && <span className="ml-2 text-xs">· {lead.source}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <details className="crm-card mt-8">
        <summary className="cursor-pointer font-heading text-lg font-medium">+ Apuntar una solicitud a mano</summary>
        <form action={createLeadAction} className="mt-5 grid gap-4 sm:grid-cols-2">
          <input name="name" required minLength={2} placeholder="Nombre *" className="crm-input" />
          <input name="company" placeholder="Empresa" className="crm-input" />
          <input name="email" type="email" placeholder="Email" className="crm-input" />
          <input name="phone" placeholder="Teléfono" className="crm-input" />
          <select name="source" className="crm-input" defaultValue="llamada">
            <option value="llamada">Llamada</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="visita">Visita</option>
            <option value="instagram">Instagram</option>
            <option value="linkedin">LinkedIn</option>
            <option value="recomendacion">Recomendación</option>
            <option value="manual">Otro</option>
          </select>
          <textarea name="message" placeholder="¿Qué necesita?" rows={3} className="crm-input sm:col-span-2" />
          <div className="sm:col-span-2">
            <button className="crm-btn-primary">Guardar solicitud</button>
          </div>
        </form>
      </details>
    </>
  );
}
