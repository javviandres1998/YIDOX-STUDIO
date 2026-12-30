import "server-only";
import { getDb } from "@/lib/db";
import { todayInSpain } from "@/lib/seasons";
import { addDays } from "@/data/gestion";
import { formatMoney } from "@/lib/quote";
import { ensureSubscriptionPayments } from "@/lib/gestion-db";
import { notify, type PushMessage } from "@/lib/push";
import { closeUnanswered } from "@/lib/prospects-db";

/**
 * Tarea diaria (la lanza el cron de Cloudflare cada mañana):
 * 1) crea los cobros de las cuotas del mes que toquen;
 * 2) envía al móvil un resumen con lo que hay que atender hoy, solo si hay algo.
 */
export async function runDailyTasks() {
  const db = await getDb();
  await ensureSubscriptionPayments(db);
  await closeUnanswered(db);

  const today = todayInSpain();
  const row = await db
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM payments WHERE status = 'pendiente' AND due_date < ?) AS overdue_count,
         (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE status = 'pendiente' AND due_date < ?) AS overdue,
         (SELECT COUNT(*) FROM payments WHERE status = 'pendiente' AND due_date = ?) AS due_today,
         (SELECT COUNT(*) FROM subscriptions WHERE status = 'activa' AND renewal_date IN (?, ?, ?)) AS renewals,
         (SELECT COUNT(*) FROM projects WHERE phase <> 'entregado' AND due_date = ?) AS projects_today,
         (SELECT COUNT(*) FROM projects WHERE phase <> 'entregado' AND due_date < ?) AS projects_late,
         (SELECT COUNT(*) FROM leads WHERE status = 'nuevo') AS new_leads,
         (SELECT COUNT(*) FROM prospects WHERE next_action_date IS NOT NULL AND next_action_date <= ? AND status NOT IN ('descartado', 'interesado')) AS follow_ups,
         (SELECT COUNT(*) FROM bookings WHERE status = 'confirmada' AND date = ?) AS calls_today`
    )
    .bind(today, today, today, addDays(today, 30), addDays(today, 7), today, today, today, today, today)
    .first<{
      overdue_count: number;
      overdue: number;
      due_today: number;
      renewals: number;
      projects_today: number;
      projects_late: number;
      new_leads: number;
      follow_ups: number;
      calls_today: number;
    }>();
  if (!row) return { sent: 0, lines: [] as string[] };

  const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
  const lines = [
    row.calls_today > 0 && `${plural(row.calls_today, "llamada reservada", "llamadas reservadas")} hoy`,
    row.overdue_count > 0 && `${plural(row.overdue_count, "cobro vencido", "cobros vencidos")} (${formatMoney(row.overdue)})`,
    row.due_today > 0 && `${plural(row.due_today, "cobro vence", "cobros vencen")} hoy`,
    row.renewals > 0 && `${plural(row.renewals, "cuota por renovar", "cuotas por renovar")}`,
    row.projects_today > 0 && `${plural(row.projects_today, "entrega", "entregas")} prevista(s) hoy`,
    row.projects_late > 0 && `${plural(row.projects_late, "proyecto con retraso", "proyectos con retraso")}`,
    row.new_leads > 0 && `${plural(row.new_leads, "solicitud sin atender", "solicitudes sin atender")}`,
    row.follow_ups > 0 && `${plural(row.follow_ups, "seguimiento de prospección", "seguimientos de prospección")}`,
  ].filter(Boolean) as string[];
  if (lines.length === 0) return { sent: 0, lines };

  const url =
    row.calls_today > 0
      ? "/crm/llamadas"
      : row.overdue_count > 0 || row.due_today > 0
      ? "/crm/cobros?ver=vencidos"
      : row.projects_today > 0 || row.projects_late > 0
        ? "/crm/proyectos"
        : row.renewals > 0
          ? "/crm/cuotas"
          : row.new_leads > 0
            ? "/crm/embudo"
            : "/crm/prospeccion?ver=hoy";
  const message: PushMessage = { title: "Tu día en Yidox", body: lines.join(" · "), url, tag: "resumen-diario" };
  const result = await notify(message);
  return { ...result, lines };
}
