import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getVisitStats, type Breakdown, type CampaignRow, type ChannelRow } from "@/lib/visits-db";
import { formatIsoDate } from "@/lib/seasons";
import { sectors } from "@/data/sectors";
import { servicePages } from "@/data/services";
import { clientCases } from "@/data/cases";
import { EmptyState, PageHeader } from "@/components/crm/ui";

export const metadata = { title: "Visitas" };

const RANGES = [7, 30, 90] as const;

const PAGE_NAMES: Record<string, string> = {
  "/": "Portada",
  "/automatizaciones": "Automatizaciones",
  "/aviso-legal": "Aviso legal",
  "/privacidad": "Privacidad",
  "/cookies": "Cookies",
  "/que-necesito": "Test «¿Qué necesito?»",
  "/guia-automatizacion": "Guía gratuita",
  "/blog": "Blog",
  ...Object.fromEntries(servicePages.map((service) => [`/servicios/${service.slug}`, `Servicio: ${service.name}`])),
  ...Object.fromEntries(sectors.map((sector) => [`/sectores/${sector.slug}`, `Sector: ${sector.name}`])),
  ...Object.fromEntries(clientCases.map((item) => [`/casos/${item.slug}`, `Caso: ${item.client}`])),
};

/** Nombre legible de una página; las de /en y /ca llevan el idioma detrás. */
function pageName(path: string) {
  const match = /^\/(en|ca)(\/.*)?$/.exec(path);
  if (!match) return PAGE_NAMES[path] ?? path;
  const base = match[2] ?? "/";
  const name = PAGE_NAMES[base] ?? (base.startsWith("/blog/") ? `Blog: ${base.slice(6)}` : base);
  return `${name} (${match[1] === "en" ? "inglés" : "catalán"})`;
}

function DailyChart({ daily }: { daily: { day: string; visitors: number; views: number }[] }) {
  const max = Math.max(1, ...daily.map((point) => point.visitors));
  const labelEvery = daily.length > 31 ? 14 : daily.length > 7 ? 5 : 1;
  return (
    <div>
      <div className="flex h-48 items-end gap-[3px]">
        {daily.map((point) => (
          <div key={point.day} className="group relative flex h-full flex-1 items-end">
            <div
              className="w-full rounded-t-md bg-brand-indigo/80 transition-colors group-hover:bg-brand-accent"
              style={{ height: `${Math.max((point.visitors / max) * 100, point.visitors ? 4 : 1)}%` }}
            />
            <span className="pointer-events-none absolute -top-9 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-brand-ink px-2.5 py-1 text-xs text-brand-paper group-hover:block">
              {formatIsoDate(point.day).replace(/ \d{4}$/, "")}: {point.visitors} visitantes
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-[3px] text-[10px] text-crm-muted">
        {daily.map((point, index) => (
          <span key={point.day} className="flex-1 text-center">
            {index % labelEvery === 0 ? Number(point.day.slice(8)) : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

function BreakdownList({ title, rows, total, nameOf }: { title: string; rows: Breakdown; total: number; nameOf?: (label: string) => string }) {
  return (
    <section className="crm-card">
      <h2 className="font-heading text-lg font-medium">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-crm-muted">Sin datos todavía.</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-2.5">
          {rows.map((row) => {
            const share = total ? Math.round((row.visitors / total) * 100) : 0;
            return (
              <li key={row.label} className="relative overflow-hidden rounded-lg px-3 py-2 text-sm">
                <span className="absolute inset-y-0 left-0 rounded-lg bg-crm-sunken" style={{ width: `${share}%` }} aria-hidden="true" />
                <span className="relative flex justify-between gap-4">
                  <span className="truncate">{nameOf ? nameOf(row.label) : row.label}</span>
                  <span className="whitespace-nowrap font-medium">
                    {row.visitors} <span className="font-normal text-crm-muted">· {share}%</span>
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function Count({ value, tone }: { value: number; tone?: string }) {
  return <span className={value ? `font-semibold ${tone ?? "text-crm-text"}` : "text-crm-muted"}>{value}</span>;
}

function plural(value: number, one: string, many: string) {
  return value === 1 ? one : many;
}

/** «1 visitante · 2 solicitudes · 1 guía» (solo lo que no es cero, salvo los visitantes). */
function Summary({ visitors, leads, downloads, whatsapp }: { visitors: number; leads: number; downloads: number; whatsapp?: number }) {
  const parts: React.ReactNode[] = [
    <span key="v"><Count value={visitors} /> {plural(visitors, "visitante", "visitantes")}</span>,
  ];
  if (leads) parts.push(<span key="l"><Count value={leads} tone="text-brand-accent" /> {plural(leads, "solicitud", "solicitudes")}</span>);
  if (downloads) parts.push(<span key="d"><Count value={downloads} /> {plural(downloads, "guía", "guías")}</span>);
  if (whatsapp) parts.push(<span key="w"><Count value={whatsapp} tone="text-crm-positive" /> WhatsApp</span>);
  return (
    <span className="text-crm-muted">
      {parts.map((part, index) => (
        <span key={index}>
          {index ? " · " : ""}
          {part}
        </span>
      ))}
    </span>
  );
}

/** Qué trae cada procedencia: visitantes, solicitudes, descargas de la guía y WhatsApp. */
function ChannelTable({ rows, unknown }: { rows: ChannelRow[]; unknown: number }) {
  return (
    <section className="crm-card mt-6">
      <h2 className="font-heading text-lg font-medium">De dónde llegan y qué consiguen</h2>
      <p className="mt-1 text-sm text-crm-muted">
        Cada solicitud, descarga de la guía o clic en WhatsApp queda unida a la procedencia de esa visita (si ocurre el mismo día que llega).
      </p>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-crm-muted">Sin datos todavía.</p>
      ) : (
        <>
        <ul className="mt-4 divide-y divide-crm-line sm:hidden">
          {rows.map((row) => {
            return (
              <li key={row.label} className="py-3 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-medium">{row.label}</span>
                  <span className="text-xs text-crm-muted">{row.visitors && row.leads ? `${Math.min(100, Math.round((row.leads / row.visitors) * 100))}% piden presupuesto` : ""}</span>
                </div>
                <p className="mt-0.5"><Summary visitors={row.visitors} leads={row.leads} downloads={row.downloads} whatsapp={row.whatsapp} /></p>
              </li>
            );
          })}
        </ul>
        <div className="-mx-2 mt-4 hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[30rem] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-crm-muted">
                <th className="px-2 py-2 font-medium">Procedencia</th>
                <th className="px-2 py-2 text-right font-medium">Visitantes</th>
                <th className="px-2 py-2 text-right font-medium">Solicitudes</th>
                <th className="px-2 py-2 text-right font-medium">Guía</th>
                <th className="px-2 py-2 text-right font-medium">WhatsApp</th>
                <th className="px-2 py-2 text-right font-medium" title="Solicitudes por cada 100 visitantes">% solicitud</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-line">
              {rows.map((row) => {
                const rate = row.visitors ? Math.min(100, Math.round((row.leads / row.visitors) * 100)) : 0;
                return (
                  <tr key={row.label}>
                    <td className="px-2 py-2.5 font-medium">{row.label}</td>
                    <td className="px-2 py-2.5 text-right tabular-nums">{row.visitors}</td>
                    <td className="px-2 py-2.5 text-right tabular-nums"><Count value={row.leads} tone="text-brand-accent" /></td>
                    <td className="px-2 py-2.5 text-right tabular-nums"><Count value={row.downloads} /></td>
                    <td className="px-2 py-2.5 text-right tabular-nums"><Count value={row.whatsapp} tone="text-crm-positive" /></td>
                    <td className="px-2 py-2.5 text-right tabular-nums text-crm-muted">{row.visitors ? `${rate}%` : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}
      {unknown > 0 ? (
        <p className="mt-3 text-xs text-crm-muted">
          {unknown === 1 ? "1 solicitud" : `${unknown} solicitudes`} sin procedencia: llegaron antes de medirlo o en otro día distinto al de la visita.
        </p>
      ) : null}
    </section>
  );
}

/** Lo que trae cada post de LinkedIn (sus enlaces llevan una marca invisible). */
function CampaignList({ rows }: { rows: CampaignRow[] }) {
  return (
    <section className="crm-card mt-6">
      <h2 className="font-heading text-lg font-medium">Tus posts de LinkedIn</h2>
      <p className="mt-1 text-sm text-crm-muted">Gente que ha entrado desde el enlace de cada post y lo que ha hecho después.</p>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-crm-muted">
          Todavía ninguno. Los posts que prepara n8n a partir de ahora llevan el enlace marcado; cuando alguien entre desde uno, aparecerá aquí.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-crm-line">
          {rows.map((row) => (
            <li key={row.postId} className="py-3 text-sm">
              <Link href={`/crm/blog/${row.postId}#linkedin`} className="font-medium hover:underline">
                {row.title}
              </Link>
              <p className="mt-0.5">
                <Summary visitors={row.visitors} leads={row.leads} downloads={row.downloads} />
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function VisitsPage({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  await requireUser();
  const { dias } = await searchParams;
  const days = RANGES.find((range) => String(range) === dias) ?? 30;
  const stats = await getVisitStats(days);

  const change = stats.previousVisitors ? Math.round(((stats.visitors - stats.previousVisitors) / stats.previousVisitors) * 100) : null;
  const conversion = stats.visitors ? ((stats.leads / stats.visitors) * 100).toFixed(1).replace(".", ",") : "0";
  const cards = [
    { label: "Visitantes", value: stats.visitors, note: change === null ? "sin datos del periodo anterior" : `${change >= 0 ? "+" : ""}${change}% vs. periodo anterior`, accent: "text-crm-link" },
    { label: "Páginas vistas", value: stats.views, note: stats.visitors ? `${(stats.views / stats.visitors).toFixed(1).replace(".", ",")} por visitante` : "", accent: "text-crm-text" },
    { label: "Solicitudes por la web", value: stats.leads, note: `${conversion}% de los visitantes (formulario y test)`, accent: "text-brand-accent" },
    { label: "Clics en WhatsApp", value: stats.whatsapp, note: stats.visitors ? `${((stats.whatsapp / stats.visitors) * 100).toFixed(1).replace(".", ",")}% de los visitantes` : "botón verde de la web", accent: "text-crm-positive" },
    { label: "Hoy", value: stats.today, note: "visitantes", accent: "text-crm-text" },
  ];

  return (
    <>
      <PageHeader
        title="Visitas a la web"
        description="Cuánta gente entra, qué mira y de dónde viene. Sin cookies: no se guarda la IP ni nada que identifique a nadie. Tus propias visitas (con el CRM abierto) no cuentan."
        actions={
          <div className="flex rounded-full bg-crm-surface p-1 ring-1 ring-crm-line">
            {RANGES.map((range) => (
              <Link
                key={range}
                href={`/crm/visitas?dias=${range}`}
                className={`rounded-full px-3.5 py-1.5 text-sm ${range === days ? "bg-crm-text text-crm-bg" : "text-crm-muted hover:text-crm-text"}`}
              >
                {range} días
              </Link>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5 [&>*]:min-w-0">
        {cards.map((card) => (
          <div key={card.label} className="crm-card">
            <p className="text-sm text-crm-muted">{card.label}</p>
            <p className={`mt-2 font-heading text-3xl font-medium ${card.accent}`}>{card.value.toLocaleString("es-ES")}</p>
            <p className="mt-1 text-xs text-crm-muted">{card.note}</p>
          </div>
        ))}
      </div>

      {stats.views === 0 ? (
        <div className="mt-8">
          <EmptyState>
            Aún no hay visitas registradas en este periodo. Se empiezan a contar desde hoy: vuelve en un rato.
          </EmptyState>
        </div>
      ) : (
        <>
          <section className="crm-card mt-6">
            <div className="flex items-baseline justify-between">
              <h2 className="font-heading text-lg font-medium">Visitantes por día</h2>
              <p className="text-xs text-crm-muted">
                {formatIsoDate(stats.start)} – {formatIsoDate(stats.end)}
              </p>
            </div>
            <div className="mt-8">
              <DailyChart daily={stats.daily} />
            </div>
          </section>

          <ChannelTable rows={stats.channels} unknown={stats.leadsUnknown} />
          <CampaignList rows={stats.campaigns} />

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <BreakdownList title="Páginas más vistas" rows={stats.pages} total={stats.visitors} nameOf={pageName} />
            <BreakdownList title="Dispositivo" rows={stats.devices} total={stats.visitors} />
            <BreakdownList title="Desde dónde (aproximado)" rows={stats.places} total={stats.visitors} />
          </div>
        </>
      )}
    </>
  );
}
