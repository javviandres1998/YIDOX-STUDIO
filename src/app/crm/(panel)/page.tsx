import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getBlackFriday, getPublicSiteState, getSeasons } from "@/lib/site-state";
import { blackFridayRange, formatIsoDate, seasonRange, todayInSpain } from "@/lib/seasons";
import { computeTotals, formatMoney, type QuoteLine } from "@/lib/quote";
import { EmptyState, LeadStatusPill, PageHeader, formatDateTime } from "@/components/crm/ui";
import { getVisitSummary } from "@/lib/visits-db";

export const metadata = { title: "Inicio" };

type LeadRow = { id: number; name: string; company: string | null; status: string; created_at: string };

export default async function CrmHome() {
  const user = await requireUser();
  const db = await getDb();
  const today = todayInSpain();
  const year = Number(today.slice(0, 4));

  const [counts, latest, openQuotes, siteState, seasons, visits] = await Promise.all([
    db
      .prepare(
        `SELECT
           SUM(status = 'nuevo') AS nuevas,
           SUM(created_at >= datetime('now', 'start of month')) AS mes,
           SUM(status = 'ganado') AS ganadas,
           COUNT(*) AS total
         FROM leads`
      )
      .first<{ nuevas: number | null; mes: number | null; ganadas: number | null; total: number }>(),
    db.prepare("SELECT id, name, company, status, created_at FROM leads ORDER BY created_at DESC LIMIT 6").all<LeadRow>(),
    db
      .prepare("SELECT items, discount_type, discount_value FROM quotes WHERE status IN ('borrador', 'enviado')")
      .all<{ items: string; discount_type: "pct" | "eur"; discount_value: number }>(),
    getPublicSiteState(),
    getSeasons(),
    getVisitSummary(),
  ]);

  const pipeline = openQuotes.results.reduce((total, quote) => {
    const totals = computeTotals({
      lines: JSON.parse(quote.items) as QuoteLine[],
      discountType: quote.discount_type,
      discountValue: quote.discount_value,
      includeVat: false,
    });
    return total + totals.oneTimeNet;
  }, 0);

  // Aviso de Black Friday: desde 45 días antes, si aún no has decidido los descuentos.
  const bfRange = blackFridayRange(today > blackFridayRange(year).end ? year + 1 : year);
  const bfYear = Number(bfRange.start.slice(0, 4));
  const bf = await getBlackFriday(bfYear);
  const daysToBf = Math.round((Date.parse(bfRange.start) - Date.parse(today)) / 86_400_000);
  const bfEnabled = seasons.find((season) => season.slug === "blackfriday")?.enabled;
  const bfAlert = bfEnabled && daysToBf <= 45 && today <= bfRange.end && (!bf || bf.status === "pendiente");

  const upcoming = seasons
    .filter((season) => season.enabled)
    .map((season) => ({ season, range: seasonRange(season, today) }))
    .filter((entry) => entry.range && entry.range.start > today)
    .sort((a, b) => (a.range!.start < b.range!.start ? -1 : 1))[0];

  const stats = [
    { label: "Visitantes hoy", value: visits.today, href: "/crm/visitas?dias=7", accent: "text-brand-teal-deep", note: `${visits.week} en 7 días` },
    { label: "Solicitudes nuevas", value: counts?.nuevas ?? 0, href: "/crm/solicitudes?estado=nuevo", accent: "text-brand-accent" },
    { label: "Clientes ganados", value: counts?.ganadas ?? 0, href: "/crm/solicitudes?estado=ganado", accent: "text-brand-indigo-deep" },
    { label: "En presupuestos abiertos", value: formatMoney(pipeline), href: "/crm/presupuestos", accent: "text-brand-ink" },
  ];

  return (
    <>
      <PageHeader
        title={`Hola${user.name ? `, ${user.name}` : ""} 👋`}
        description="Lo que está pasando en Yidox Studio hoy."
        actions={
          <Link href="/crm/presupuestos/nuevo" className="crm-btn-primary">
            + Nuevo presupuesto
          </Link>
        }
      />

      {bfAlert && (
        <Link
          href="/crm/fechas#black-friday"
          className="mb-6 flex items-center justify-between gap-4 rounded-2xl bg-brand-ink px-6 py-5 text-brand-paper"
        >
          <span>
            <strong className="font-heading text-lg font-medium">Black Friday: falta tu visto bueno</strong>
            <span className="mt-1 block text-sm text-brand-paper/70">
              Empieza el {formatIsoDate(bfRange.start)}. Revisa los descuentos: sin tu aprobación no se aplica nada en la web.
            </span>
          </span>
          <span className="crm-btn-primary flex-none">Revisar</span>
        </Link>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="crm-card transition-shadow hover:shadow-lg hover:shadow-brand-indigo/10">
            <p className="text-sm text-brand-muted">{stat.label}</p>
            <p className={`mt-2 font-heading text-3xl font-medium ${stat.accent}`}>{stat.value}</p>
            {"note" in stat && <p className="mt-1 text-xs text-brand-muted">{stat.note}</p>}
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <section className="crm-card lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-medium">Últimas solicitudes</h2>
            <Link href="/crm/solicitudes" className="text-sm text-brand-indigo-deep hover:underline">
              Ver todas
            </Link>
          </div>
          {latest.results.length === 0 ? (
            <div className="mt-4">
              <EmptyState>Aún no hay solicitudes. Las que lleguen desde el formulario de la web aparecerán aquí.</EmptyState>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-black/5">
              {latest.results.map((lead) => (
                <li key={lead.id}>
                  <Link href={`/crm/solicitudes/${lead.id}`} className="flex items-center gap-4 py-3 hover:text-brand-indigo-deep">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{lead.name}</span>
                      <span className="block truncate text-sm text-brand-muted">{lead.company || "Sin empresa"}</span>
                    </span>
                    <LeadStatusPill status={lead.status} />
                    <span className="hidden w-28 text-right text-xs text-brand-muted sm:block">{formatDateTime(lead.created_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="crm-card">
          <h2 className="font-heading text-lg font-medium">Tu web ahora</h2>
          <dl className="mt-4 flex flex-col gap-4 text-sm">
            <div>
              <dt className="text-brand-muted">Fecha especial</dt>
              <dd className="mt-1 font-medium">
                {siteState.season ? `${siteState.season.name} (activa)` : "Ninguna activa"}
              </dd>
              {upcoming?.range && (
                <dd className="mt-1 text-brand-muted">
                  Próxima: {upcoming.season.name}, desde el {formatIsoDate(upcoming.range.start)}
                </dd>
              )}
            </div>
            <div>
              <dt className="text-brand-muted">Oferta</dt>
              <dd className="mt-1 font-medium">{siteState.offer ? siteState.offer.text : "Sin oferta publicada"}</dd>
            </div>
            <div>
              <dt className="text-brand-muted">Secciones ocultas</dt>
              <dd className="mt-1 font-medium">{siteState.sections.filter((section) => !section.visible).length}</dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/crm/web" className="crm-btn">
              Cambiar la web
            </Link>
            <Link href="/crm/fechas" className="crm-btn">
              Fechas
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
