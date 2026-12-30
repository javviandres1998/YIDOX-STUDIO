import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getPipeline } from "@/lib/sales-db";
import { OPEN_STATUSES } from "@/data/crm";
import { formatMoney } from "@/lib/quote";
import { todayInSpain } from "@/lib/seasons";
import { PageHeader, StatCard } from "@/components/crm/ui";
import { PipelineBoard, type BoardCard } from "@/components/crm/PipelineBoard";

export const metadata = { title: "Embudo de ventas" };

const daysSince = (value: string | null) =>
  value ? Math.max(0, Math.floor((Date.now() - new Date(`${value.replace(" ", "T")}Z`).getTime()) / 86_400_000)) : 0;

export default async function PipelinePage() {
  await requireUser();
  const db = await getDb();
  const [pipeline, stats] = await Promise.all([
    getPipeline(),
    db
      .prepare(
        `SELECT
           COALESCE(SUM(CASE WHEN status = 'ganado' AND stage_changed_at >= datetime('now', 'start of month') THEN value_once END), 0) AS won_month,
           COALESCE(SUM(CASE WHEN status = 'ganado' AND stage_changed_at >= datetime('now', 'start of month') THEN value_monthly END), 0) AS won_month_monthly,
           SUM(status = 'ganado' AND stage_changed_at >= datetime('now', '-90 days')) AS won_90,
           SUM(status = 'perdido' AND stage_changed_at >= datetime('now', '-90 days')) AS lost_90
         FROM leads`
      )
      .first<{ won_month: number; won_month_monthly: number; won_90: number | null; lost_90: number | null }>(),
  ]);

  const today = todayInSpain();
  const open = pipeline.filter((item) => (OPEN_STATUSES as readonly string[]).includes(item.status));
  const openOnce = open.reduce((sum, item) => sum + item.value_once, 0);
  const openMonthly = open.reduce((sum, item) => sum + item.value_monthly, 0);
  const closed = (stats?.won_90 ?? 0) + (stats?.lost_90 ?? 0);
  const winRate = closed > 0 ? Math.round(((stats?.won_90 ?? 0) / closed) * 100) : null;

  const cards: BoardCard[] = pipeline.map((item) => ({
    id: item.id,
    status: item.status,
    clientName: item.client_name,
    title: item.title || item.message?.slice(0, 80) || "Sin título",
    valueOnce: item.value_once,
    valueMonthly: item.value_monthly,
    daysInStage: daysSince(item.stage_changed_at ?? item.updated_at),
    expectedClose: item.expected_close,
    overdue: Boolean(item.expected_close && item.expected_close < today && (OPEN_STATUSES as readonly string[]).includes(item.status)),
    source: item.source,
    lang: item.lang ?? "es",
  }));

  return (
    <>
      <PageHeader
        eyebrow="Ventas"
        title="Embudo"
        description="Cada tarjeta es algo que puedes vender. Arrástrala de fase a medida que avanza; los cambios quedan en el historial del cliente."
        actions={
          <Link href="/crm/clientes/nuevo" className="crm-btn-primary">
            + Nueva oportunidad
          </Link>
        }
      />

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="En juego" value={formatMoney(openOnce)} note={`${open.length} abiertas${openMonthly > 0 ? ` · +${formatMoney(openMonthly)}/mes` : ""}`} />
        <StatCard
          label="Ganado este mes"
          value={formatMoney(stats?.won_month ?? 0)}
          note={(stats?.won_month_monthly ?? 0) > 0 ? `+${formatMoney(stats!.won_month_monthly)}/mes en cuotas` : "Proyectos cerrados"}
          tone="text-crm-positive"
        />
        <StatCard label="Tasa de cierre" value={winRate === null ? "—" : `${winRate}%`} note="Ganadas frente a cerradas, 90 días" />
        <StatCard
          label="Nuevas sin atender"
          value={pipeline.filter((item) => item.status === "nuevo").length}
          note="Contesta antes que tu competencia"
          tone="text-crm-hot"
        />
      </div>

      <PipelineBoard cards={cards} />
    </>
  );
}
