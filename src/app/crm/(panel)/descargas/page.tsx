import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listDownloads } from "@/lib/downloads";
import { deleteDownloadAction, moveDownloadToPipelineAction } from "@/app/crm/downloads-actions";
import { EmptyState, PageHeader, Panel, Pill, StatCard, formatDate } from "@/components/crm/ui";
import { ConfirmButton } from "@/components/crm/ConfirmButton";
import { MAIN_GUIDE, getGuide } from "@/data/guides";
import { CALCULATOR_GUIDE, summarizeCalcDetails } from "@/lib/calculator";

export const metadata = { title: "Descargas" };

export default async function DownloadsPage() {
  await requireUser();
  const rows = await listDownloads();
  const guideRows = rows.filter((row) => row.guide !== CALCULATOR_GUIDE);
  const opened = guideRows.filter((row) => row.downloads > 0).length;
  const subscribers = rows.filter((row) => row.marketing === 1 && !row.unsubscribed_at).length;
  const monthStart = new Date().toISOString().slice(0, 7);
  const thisMonth = rows.filter((row) => row.created_at.startsWith(monthStart)).length;

  return (
    <>
      <PageHeader
        eyebrow="Ventas"
        title="Descargas"
        description="Personas que han pedido la guía gratuita o el informe de la calculadora. Todavía no son clientes: cuando veas interés, pásalas al embudo."
        actions={
          <>
            <Link href={MAIN_GUIDE.landing} target="_blank" className="crm-btn">
              Ver la página de la guía
            </Link>
            {subscribers > 0 && (
              // Es una descarga (CSV), no una página: enlace normal a propósito.
              // eslint-disable-next-line @next/next/no-html-link-for-pages
              <a href="/crm/descargas/exportar" className="crm-btn">
                Descargar suscriptores (CSV)
              </a>
            )}
          </>
        }
      />

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4 [&>*]:min-w-0">
        <StatCard label="Total" value={String(rows.length)} note={`${rows.filter((row) => row.guide === CALCULATOR_GUIDE).length} de la calculadora`} />
        <StatCard label="Este mes" value={String(thisMonth)} note="nuevas descargas" />
        <StatCard label="La han abierto" value={String(opened)} note={guideRows.length ? `${Math.round((opened / guideRows.length) * 100)}% de los que pidieron la guía` : "enlace del email"} />
        <StatCard label="Aceptan novedades" value={String(subscribers)} note="puedes escribirles por email" />
      </div>

      {rows.length === 0 ? (
        <EmptyState>Aún no ha pedido nadie la guía. Se pide desde la portada y desde {MAIN_GUIDE.landing}.</EmptyState>
      ) : (
        <Panel title="Quién lo ha pedido" flush>
          <ul className="divide-y divide-crm-line">
            {rows.map((row) => (
              <li key={row.id} className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {row.name}
                    {row.company && <span className="font-normal text-crm-muted"> · {row.company}</span>}
                  </p>
                  <p className="truncate text-sm text-crm-muted">
                    <a href={`mailto:${row.email}`} className="hover:text-crm-link">
                      {row.email}
                    </a>
                    {" · "}
                    {formatDate(row.created_at)}
                    {row.requests > 1 && ` · la pidió ${row.requests} veces`}
                    {getGuide(row.guide) && getGuide(row.guide) !== MAIN_GUIDE && ` · ${getGuide(row.guide)!.title}`}
                  </p>
                  {row.guide === CALCULATOR_GUIDE && summarizeCalcDetails(row.details) && (
                    <ul className="mt-2 space-y-0.5 text-sm">
                      {summarizeCalcDetails(row.details)!.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {row.guide === CALCULATOR_GUIDE ? (
                      <Pill label="Calculadora" className="bg-amber-500/10 text-crm-warn ring-amber-500/25" />
                    ) : row.downloads > 0 ? (
                      <Pill label="Abrió la guía" className="bg-emerald-500/10 text-crm-positive ring-emerald-500/25" />
                    ) : (
                      <Pill label="Aún no la ha abierto" className="bg-crm-sunken text-crm-muted ring-crm-line" />
                    )}
                    {row.lang && row.lang !== "es" && (
                      <Pill label={`La pidió en ${row.lang === "en" ? "inglés" : "catalán"}`} className="bg-sky-500/10 text-crm-link ring-sky-500/25" />
                    )}
                    {row.unsubscribed_at ? (
                      <Pill label="Se dio de baja" className="bg-crm-sunken text-crm-muted ring-crm-line" />
                    ) : row.marketing ? (
                      <Pill label="Acepta novedades" className="bg-sky-500/10 text-crm-link ring-sky-500/25" />
                    ) : null}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {row.lead_id ? (
                    <Link href={`/crm/embudo/${row.lead_id}`} className="crm-btn">
                      Ver en el embudo
                    </Link>
                  ) : (
                    <form action={moveDownloadToPipelineAction}>
                      <input type="hidden" name="id" value={row.id} />
                      <button className="crm-btn-primary">Pasar al embudo</button>
                    </form>
                  )}
                  <form>
                    <input type="hidden" name="id" value={row.id} />
                    <ConfirmButton message={`¿Borrar los datos de ${row.name}? No se puede deshacer.`} formAction={deleteDownloadAction}>
                      Borrar
                    </ConfirmButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}
