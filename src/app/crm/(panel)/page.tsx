import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getBlackFriday, getPublicSiteState, getSeasons } from "@/lib/site-state";
import { blackFridayRange, formatIsoDate, seasonRange, todayInSpain } from "@/lib/seasons";
import { formatMoney } from "@/lib/quote";
import { LEAD_STATUSES, OPEN_STATUSES, activityKind } from "@/data/crm";
import { Avatar, EmptyState, LeadStatusPill, PageHeader, Panel, StatCard, formatDateTime, timeAgo } from "@/components/crm/ui";
import { getVisitSummary } from "@/lib/visits-db";
import { ensureSubscriptionPayments, getMoneySummary, getRecurringSummary } from "@/lib/gestion-db";

export const metadata = { title: "Inicio" };

type TodoRow = {
  id: number;
  client_id: number;
  client_name: string;
  title: string | null;
  status: string;
  value_once: number;
  expected_close: string | null;
  stage_changed_at: string | null;
  created_at: string;
  reason: "nuevo" | "vencido" | "seguimiento";
};

function greeting() {
  const hour = Number(new Intl.DateTimeFormat("es-ES", { hour: "numeric", hour12: false, timeZone: "Europe/Madrid" }).format(new Date()));
  return hour < 6 ? "Buenas noches" : hour < 14 ? "Buenos días" : hour < 21 ? "Buenas tardes" : "Buenas noches";
}

const REASONS = {
  nuevo: "Sin contestar",
  vencido: "Cierre previsto vencido",
  seguimiento: "Propuesta sin respuesta hace +7 días",
};

export default async function CrmHome() {
  const user = await requireUser();
  const db = await getDb();
  const today = todayInSpain();
  const year = Number(today.slice(0, 4));
  const open = OPEN_STATUSES.map((status) => `'${status}'`).join(", ");

  await ensureSubscriptionPayments(db);
  const [stages, won, todo, recent, siteState, seasons, visits, money, recurring, lateProjects, followUps] = await Promise.all([
    db
      .prepare(`SELECT status, COUNT(*) AS total, COALESCE(SUM(value_once), 0) AS value FROM leads WHERE status IN (${open}) GROUP BY status`)
      .all<{ status: string; total: number; value: number }>(),
    db
      .prepare(
        `SELECT COALESCE(SUM(value_once), 0) AS once, COALESCE(SUM(value_monthly), 0) AS monthly, COUNT(*) AS total
         FROM leads WHERE status = 'ganado' AND stage_changed_at >= datetime('now', 'start of month')`
      )
      .first<{ once: number; monthly: number; total: number }>(),
    db
      .prepare(
        `SELECT l.id, l.client_id, c.name AS client_name, l.title, l.status, l.value_once, l.expected_close, l.stage_changed_at, l.created_at,
                CASE
                  WHEN l.status = 'nuevo' THEN 'nuevo'
                  WHEN l.expected_close IS NOT NULL AND l.expected_close < ? THEN 'vencido'
                  ELSE 'seguimiento'
                END AS reason
         FROM leads l JOIN clients c ON c.id = l.client_id
         WHERE l.status = 'nuevo'
            OR (l.status IN (${open}) AND l.expected_close IS NOT NULL AND l.expected_close < ?)
            OR (l.status = 'propuesta' AND COALESCE(l.stage_changed_at, l.updated_at) < datetime('now', '-7 days'))
         ORDER BY CASE l.status WHEN 'nuevo' THEN 0 ELSE 1 END, l.created_at
         LIMIT 8`
      )
      .bind(today, today)
      .all<TodoRow>(),
    db
      .prepare(
        `SELECT a.id, a.kind, a.body, a.created_at, c.id AS client_id, c.name AS client_name
         FROM activities a JOIN clients c ON c.id = a.client_id ORDER BY a.created_at DESC, a.id DESC LIMIT 6`
      )
      .all<{ id: number; kind: string; body: string; created_at: string; client_id: number; client_name: string }>(),
    getPublicSiteState(),
    getSeasons(),
    getVisitSummary(),
    getMoneySummary(),
    getRecurringSummary(),
    db.prepare("SELECT COUNT(*) AS total FROM projects WHERE phase <> 'entregado' AND due_date < ?").bind(today).first<{ total: number }>(),
    db
      .prepare("SELECT COUNT(*) AS total FROM prospects WHERE next_action_date IS NOT NULL AND next_action_date <= ? AND status NOT IN ('descartado', 'interesado')")
      .bind(today)
      .first<{ total: number }>(),
  ]);

  const alerts = [
    (money?.overdue ?? 0) > 0 && {
      href: "/crm/cobros?ver=vencidos",
      tone: "text-crm-hot",
      title: `${formatMoney(money!.overdue)} sin cobrar a tiempo`,
      note: `${money!.overdue_count ?? 0} cobro(s) vencido(s)`,
    },
    (recurring?.renewals ?? 0) > 0 && {
      href: "/crm/cuotas",
      tone: "text-crm-warn",
      title: `${recurring!.renewals} cuota(s) por renovar`,
      note: "Acaban en 30 días o menos",
    },
    (lateProjects?.total ?? 0) > 0 && {
      href: "/crm/proyectos",
      tone: "text-crm-hot",
      title: `${lateProjects!.total} proyecto(s) con retraso`,
      note: "La fecha de entrega ya ha pasado",
    },
    (followUps?.total ?? 0) > 0 && {
      href: "/crm/prospeccion?ver=hoy",
      tone: "text-crm-warn",
      title: `${followUps!.total} seguimiento(s) de prospección`,
      note: "Empresas a las que toca volver a escribir hoy",
    },
  ].filter(Boolean) as { href: string; tone: string; title: string; note: string }[];

  const openTotal = stages.results.reduce((sum, row) => sum + row.value, 0);
  const openCount = stages.results.reduce((sum, row) => sum + row.total, 0);
  const newCount = stages.results.find((row) => row.status === "nuevo")?.total ?? 0;
  const maxStage = Math.max(1, ...stages.results.map((row) => row.value));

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

  const dateLabel = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Madrid" }).format(new Date());

  return (
    <>
      <PageHeader
        eyebrow={dateLabel}
        title={`${greeting()}${user.name ? `, ${user.name}` : ""}`}
        actions={
          <>
            <Link href="/crm/clientes/nuevo" className="crm-btn">
              + Cliente
            </Link>
            <Link href="/crm/presupuestos/nuevo" className="crm-btn-primary">
              + Presupuesto
            </Link>
          </>
        }
      />

      {bfAlert && (
        <Link
          href="/crm/fechas#black-friday"
          className="mb-6 flex items-center justify-between gap-4 rounded-2xl bg-brand-ink px-6 py-5 text-brand-paper ring-1 ring-white/10"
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

      {alerts.length > 0 && (
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          {alerts.map((alert) => (
            <Link
              key={alert.href}
              href={alert.href}
              className="flex items-center gap-3 rounded-2xl border border-crm-line bg-crm-surface px-4 py-3 transition-colors hover:border-crm-link/40"
            >
              <span className={`text-lg ${alert.tone}`} aria-hidden="true">
                ●
              </span>
              <span className="min-w-0">
                <span className={`block truncate text-sm font-semibold ${alert.tone}`}>{alert.title}</span>
                <span className="block truncate text-xs text-crm-muted">{alert.note}</span>
              </span>
            </Link>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Visitantes hoy" value={visits.today} note={`${visits.week} en 7 días`} href="/crm/visitas?dias=7" tone="text-crm-positive" />
        <StatCard label="Nuevas sin atender" value={newCount} note="Oportunidades por contestar" href="/crm/embudo" tone="text-crm-hot" />
        <StatCard label="En juego" value={formatMoney(openTotal)} note={`${openCount} oportunidades abiertas`} href="/crm/embudo" />
        <StatCard
          label="Ganado este mes"
          value={formatMoney(won?.once ?? 0)}
          note={(won?.monthly ?? 0) > 0 ? `+${formatMoney(won!.monthly)}/mes en cuotas` : `${won?.total ?? 0} cerradas`}
          href="/crm/embudo"
          tone="text-crm-link"
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3 [&>*]:min-w-0">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Panel
            title="Para atender"
            flush
            action={
              <Link href="/crm/embudo" className="text-sm text-crm-link hover:underline">
                Ver embudo
              </Link>
            }
          >
            {todo.results.length === 0 ? (
              <div className="p-6">
                <EmptyState>Todo al día. Las solicitudes nuevas y los seguimientos pendientes aparecerán aquí.</EmptyState>
              </div>
            ) : (
              <ul className="divide-y divide-crm-line">
                {todo.results.map((item) => (
                  <li key={item.id}>
                    <Link href={`/crm/embudo/${item.id}`} className="flex items-center gap-4 px-6 py-3.5 transition-colors hover:bg-crm-sunken">
                      <Avatar name={item.client_name} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{item.client_name}</span>
                        <span className="block truncate text-xs text-crm-muted">
                          {item.title || "Sin título"} · <span className={item.reason === "seguimiento" ? "" : "text-crm-hot"}>{REASONS[item.reason]}</span>
                        </span>
                      </span>
                      <span className="hidden text-sm tabular-nums sm:block">{item.value_once > 0 ? formatMoney(item.value_once) : ""}</span>
                      <LeadStatusPill status={item.status} />
                      <span className="hidden w-16 text-right text-xs text-crm-muted md:block">{timeAgo(item.created_at)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Embudo abierto">
            <div className="flex flex-col gap-3">
              {LEAD_STATUSES.filter((stage) => (OPEN_STATUSES as readonly string[]).includes(stage.id)).map((stage) => {
                const row = stages.results.find((item) => item.status === stage.id);
                return (
                  <Link key={stage.id} href="/crm/embudo" className="group grid grid-cols-[7rem_1fr_auto] items-center gap-4 text-sm">
                    <span className="flex items-center gap-2 text-crm-muted group-hover:text-crm-text">
                      <span className={`h-2 w-2 rounded-full ${stage.dot}`} aria-hidden="true" />
                      {stage.label}
                    </span>
                    <span className="h-2 overflow-hidden rounded-full bg-crm-text/[0.06]">
                      <span className={`block h-full rounded-full ${stage.dot}`} style={{ width: `${row ? Math.max(4, (row.value / maxStage) * 100) : 0}%` }} />
                    </span>
                    <span className="w-32 text-right tabular-nums">
                      {formatMoney(row?.value ?? 0)} <span className="text-crm-muted">· {row?.total ?? 0}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </Panel>
        </div>

        <aside className="flex flex-col gap-6">
          <Panel title="Actividad reciente">
            {recent.results.length === 0 ? (
              <p className="text-sm text-crm-muted">Aún no hay movimientos.</p>
            ) : (
              <ul className="flex flex-col gap-4">
                {recent.results.map((item) => (
                  <li key={item.id} className="flex gap-3 text-sm">
                    <span className="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-crm-sunken text-xs text-crm-muted" aria-hidden="true">
                      {activityKind(item.kind).icon}
                    </span>
                    <span className="min-w-0">
                      <Link href={`/crm/clientes/${item.client_id}`} className="font-medium hover:text-crm-link">
                        {item.client_name}
                      </Link>
                      <span className="block truncate text-crm-muted">{item.body}</span>
                      <span className="text-xs text-crm-muted">{formatDateTime(item.created_at)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Tu web ahora">
            <dl className="flex flex-col gap-4 text-sm">
              <div>
                <dt className="text-crm-muted">Fecha especial</dt>
                <dd className="mt-1 font-medium">{siteState.season ? `${siteState.season.name} (activa)` : "Ninguna activa"}</dd>
                {upcoming?.range && (
                  <dd className="mt-1 text-crm-muted">
                    Próxima: {upcoming.season.name}, desde el {formatIsoDate(upcoming.range.start)}
                  </dd>
                )}
              </div>
              <div>
                <dt className="text-crm-muted">Oferta</dt>
                <dd className="mt-1 font-medium">{siteState.offer ? siteState.offer.text : "Sin oferta publicada"}</dd>
              </div>
              <div>
                <dt className="text-crm-muted">Secciones ocultas</dt>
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
          </Panel>
        </aside>
      </div>
    </>
  );
}
