import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { PAGE_SIZE, PROSPECT_VIEWS, getProspectCounts, getProspectTemplates, listProspects, type ProspectView } from "@/lib/prospects-db";
import { CLIENT_SECTORS } from "@/data/crm";
import { contactLinks, prospectStatus } from "@/data/prospeccion";
import { todayInSpain } from "@/lib/seasons";
import { EmptyState, PageHeader, Pill, StatCard, shortDate } from "@/components/crm/ui";
import { ScoreBadge } from "@/components/crm/ScoreBadge";
import { ProspectContact } from "@/components/crm/ProspectContact";

export const metadata = { title: "Prospección" };

type Search = { ver?: string; q?: string; sector?: string; p?: string };

export default async function ProspectsPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireUser();
  const params = await searchParams;
  const { counts, contactedWeek } = await getProspectCounts();
  const defaultView: ProspectView = (counts.hoy ?? 0) > 0 ? "hoy" : "por_contactar";
  const view = (PROSPECT_VIEWS.some((item) => item.id === params.ver) ? params.ver : defaultView) as ProspectView;
  const q = (params.q ?? "").trim().slice(0, 80);
  const sector = params.sector ?? "";
  const page = Math.max(1, Number(params.p) || 1);
  const [{ rows, total }, templates] = await Promise.all([listProspects({ view, q, sector, page }), getProspectTemplates()]);
  const today = todayInSpain();
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const href = (changes: Partial<Search>) => {
    const next = new URLSearchParams();
    const merged = { ver: view, q, sector, ...changes };
    Object.entries(merged).forEach(([key, value]) => value && next.set(key, String(value)));
    return `/crm/prospeccion?${next.toString()}`;
  };

  return (
    <>
      <PageHeader
        eyebrow="Ventas"
        title="Prospección"
        description="Empresas objetivo para contactar en frío, de una en una. Las mejores, arriba."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link href="/crm/prospeccion/plantillas" className="crm-btn">
              Plantillas
            </Link>
            <Link href="/crm/prospeccion/importar" className="crm-btn-primary">
              Importar Excel / CSV
            </Link>
          </div>
        }
      />

      {counts.todos === 0 ? (
        <EmptyState>
          Aún no hay empresas. <Link href="/crm/prospeccion/importar" className="text-crm-link hover:underline">Importa tu primera lista</Link> desde Excel o CSV.
        </EmptyState>
      ) : (
        <>
          <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4 [&>*]:min-w-0">
            <StatCard label="Para hoy" value={String(counts.hoy ?? 0)} note="Seguimientos que tocan" tone={(counts.hoy ?? 0) > 0 ? "text-crm-warn" : "text-crm-text"} href={href({ ver: "hoy", p: "" })} />
            <StatCard label="Por contactar" value={String(counts.por_contactar ?? 0)} note={`${counts.todos} en total`} href={href({ ver: "por_contactar", p: "" })} />
            <StatCard label="Contactadas (7 días)" value={String(contactedWeek)} note={`${counts.respondio ?? 0} han respondido`} />
            <StatCard label="Interesadas" value={String(counts.interesado ?? 0)} note="Ya en el embudo" tone="text-crm-positive" href={href({ ver: "interesado", p: "" })} />
          </div>

          <div className="mb-4 flex gap-1 overflow-x-auto pb-1">
            {PROSPECT_VIEWS.map((item) => (
              <Link
                key={item.id}
                href={href({ ver: item.id, p: "" })}
                className={`flex-none rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                  view === item.id ? "bg-crm-text font-medium text-crm-bg" : "text-crm-muted hover:bg-crm-sunken hover:text-crm-text"
                }`}
              >
                {item.label} <span className="tabular-nums opacity-60">{counts[item.id] ?? 0}</span>
              </Link>
            ))}
          </div>

          <form className="mb-6 flex flex-col gap-3 sm:flex-row" action="/crm/prospeccion">
            <input type="hidden" name="ver" value={view} />
            <input name="q" defaultValue={q} placeholder="Buscar por nombre, población o actividad…" className="crm-input flex-1" />
            <select name="sector" defaultValue={sector} className="crm-input sm:w-60" aria-label="Sector">
              <option value="">Todos los sectores</option>
              {CLIENT_SECTORS.filter((item) => item !== "Otro").map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
              <option value="sin">Sin sector detectado</option>
            </select>
            <button className="crm-btn">Filtrar</button>
          </form>

          {rows.length === 0 ? (
            <EmptyState>{view === "hoy" ? "Nada pendiente para hoy. ¡Al día!" : "No hay empresas en esta vista."}</EmptyState>
          ) : (
            <section className="crm-card !p-0">
              <ul className="divide-y divide-crm-line">
                {rows.map((prospect) => {
                  const status = prospectStatus(prospect.status);
                  const links = contactLinks(prospect, templates);
                  const late = prospect.next_action_date && prospect.next_action_date < today;
                  return (
                    <li key={prospect.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                      <Link href={`/crm/prospeccion/${prospect.id}`} className="flex min-w-0 flex-1 items-center gap-4 hover:opacity-80">
                        <ScoreBadge score={prospect.score_manual ?? prospect.score} manual={prospect.score_manual !== null} />
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{prospect.name}</span>
                          <span className="block truncate text-xs text-crm-muted">
                            {[
                              prospect.sector ?? prospect.category,
                              prospect.city,
                              prospect.google_rating ? `${prospect.google_rating}★ (${prospect.google_reviews ?? 0})` : null,
                              prospect.website ? "con web" : "sin web",
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </span>
                      </Link>
                      <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                        {prospect.next_action_date && (
                          <span className={`text-xs ${late ? "font-semibold text-crm-hot" : prospect.next_action_date === today ? "font-semibold text-crm-warn" : "text-crm-muted"}`}>
                            {prospect.next_action_date <= today ? "Seguimiento hoy" : `Seguimiento ${shortDate(prospect.next_action_date)}`}
                          </span>
                        )}
                        <Pill label={status.label} className={status.className} dot={status.dot} />
                        {!["interesado", "descartado"].includes(prospect.status) && (
                          <ProspectContact prospectId={prospect.id} whatsapp={links.whatsapp} email={links.email} compact />
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              {pages > 1 && (
                <div className="flex items-center justify-between border-t border-crm-line px-6 py-3 text-sm">
                  <span className="text-crm-muted">
                    Página {page} de {pages} · {total} empresas
                  </span>
                  <span className="flex gap-2">
                    {page > 1 && (
                      <Link href={href({ p: String(page - 1) })} className="crm-btn">
                        ← Anterior
                      </Link>
                    )}
                    {page < pages && (
                      <Link href={href({ p: String(page + 1) })} className="crm-btn">
                        Siguiente →
                      </Link>
                    )}
                  </span>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </>
  );
}
