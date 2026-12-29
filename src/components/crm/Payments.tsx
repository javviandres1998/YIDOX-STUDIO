import Link from "next/link";
import type { Payment, Subscription } from "@/lib/gestion-db";
import { PAYMENT_METHODS, addDays, daysBetween, subscriptionStatus } from "@/data/gestion";
import { formatMoney } from "@/lib/quote";
import { todayInSpain } from "@/lib/seasons";
import { deletePaymentAction, markPaymentAction, subscriptionAction, updatePaymentAction } from "@/app/crm/actions";
import { Pill, shortDate } from "@/components/crm/ui";
import { FileUpload } from "@/components/crm/FileUpload";

function paymentState(payment: Payment, today: string) {
  if (payment.status === "cobrado") return { label: "Cobrado", className: "bg-brand-teal/15 text-crm-positive ring-brand-teal/40" };
  if (payment.due_date < today) return { label: `Vencido · ${daysBetween(payment.due_date, today)} d`, className: "bg-brand-accent/12 text-crm-hot ring-brand-accent/30" };
  return { label: "Pendiente", className: "bg-crm-text/5 text-crm-muted ring-crm-line" };
}

/** Lista de cobros con sus acciones: marcar cobrado, factura en PDF, editar y borrar. */
export function PaymentList({ payments, showClient = false, empty = "No hay cobros." }: { payments: Payment[]; showClient?: boolean; empty?: string }) {
  const today = todayInSpain();
  if (payments.length === 0) return <p className="px-6 py-5 text-sm text-crm-muted">{empty}</p>;
  return (
    <ul className="divide-y divide-crm-line">
      {payments.map((payment) => {
        const state = paymentState(payment, today);
        return (
          <li key={payment.id} className="px-6 py-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="min-w-0 flex-1 basis-56">
                {showClient && (
                  <Link href={`/crm/clientes/${payment.client_id}`} className="block truncate text-sm font-semibold hover:text-crm-link">
                    {payment.client_name}
                  </Link>
                )}
                <p className={`truncate text-sm ${showClient ? "text-crm-muted" : "font-medium"}`}>{payment.concept}</p>
                <p className="mt-0.5 text-xs text-crm-muted">
                  {payment.status === "cobrado"
                    ? `Cobrado el ${shortDate(payment.paid_at ?? payment.due_date)}${payment.method ? ` · ${payment.method}` : ""}`
                    : `Vence el ${shortDate(payment.due_date)}`}
                  {payment.invoice_number && ` · Factura ${payment.invoice_number}`}
                </p>
              </div>
              <p className="w-24 text-right font-medium tabular-nums">{formatMoney(payment.amount)}</p>
              <Pill label={state.label} className={state.className} />
              <div className="flex items-center gap-3 text-xs">
                {payment.file_id ? (
                  <a href={`/crm/archivos/${payment.file_id}`} target="_blank" rel="noopener" className="font-medium text-crm-link hover:underline" title={payment.file_name ?? ""}>
                    Ver factura
                  </a>
                ) : (
                  <FileUpload paymentId={payment.id} label="Subir factura" compact />
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-start gap-2">
              {payment.status === "cobrado" ? (
                <form action={markPaymentAction}>
                  <input type="hidden" name="id" value={payment.id} />
                  <input type="hidden" name="op" value="deshacer" />
                  <button className="text-xs text-crm-muted hover:text-crm-text">Marcar como pendiente</button>
                </form>
              ) : (
                <details className="group">
                  <summary className="crm-btn cursor-pointer list-none !px-3 !py-1 text-xs">✓ Marcar cobrado</summary>
                  <form action={markPaymentAction} className="mt-3 grid gap-2 rounded-xl border border-crm-line bg-crm-sunken p-3 sm:grid-cols-4">
                    <input type="hidden" name="id" value={payment.id} />
                    <label className="text-xs">
                      <span className="crm-label">Fecha</span>
                      <input name="paid_at" type="date" defaultValue={today} className="crm-input !py-1.5" />
                    </label>
                    <label className="text-xs">
                      <span className="crm-label">Forma de pago</span>
                      <select name="method" defaultValue="Transferencia" className="crm-input !py-1.5">
                        {PAYMENT_METHODS.map((method) => (
                          <option key={method}>{method}</option>
                        ))}
                      </select>
                    </label>
                    <label className="text-xs">
                      <span className="crm-label">Nº de factura</span>
                      <input name="invoice_number" defaultValue={payment.invoice_number ?? ""} placeholder="2027-001" className="crm-input !py-1.5" />
                    </label>
                    <div className="flex items-end">
                      <button className="crm-btn-primary w-full !py-1.5">Guardar</button>
                    </div>
                  </form>
                </details>
              )}
              <details>
                <summary className="cursor-pointer list-none px-1 py-1 text-xs text-crm-muted hover:text-crm-text">Editar</summary>
                <form action={updatePaymentAction} className="mt-3 grid gap-2 rounded-xl border border-crm-line bg-crm-sunken p-3 sm:grid-cols-5">
                  <input type="hidden" name="id" value={payment.id} />
                  <input name="concept" defaultValue={payment.concept} required className="crm-input !py-1.5 sm:col-span-2" aria-label="Concepto" />
                  <input name="amount" type="number" min="0" step="0.01" defaultValue={payment.amount} required className="crm-input !py-1.5" aria-label="Importe" />
                  <input name="due_date" type="date" defaultValue={payment.due_date} className="crm-input !py-1.5" aria-label="Vencimiento" />
                  <input name="invoice_number" defaultValue={payment.invoice_number ?? ""} placeholder="Nº factura" className="crm-input !py-1.5" aria-label="Número de factura" />
                  <div className="flex items-center gap-3 sm:col-span-5">
                    <button className="crm-btn !py-1.5 text-xs">Guardar cambios</button>
                    <button formAction={deletePaymentAction} className="crm-btn-danger">
                      Borrar cobro
                    </button>
                  </div>
                </form>
              </details>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Cuotas mensuales con sus acciones: activar, pausar, renovar, cambiar importe. */
export function SubscriptionList({ subscriptions, showClient = false }: { subscriptions: Subscription[]; showClient?: boolean }) {
  const today = todayInSpain();
  if (subscriptions.length === 0) return <p className="px-6 py-5 text-sm text-crm-muted">Sin cuotas.</p>;
  return (
    <ul className="divide-y divide-crm-line">
      {subscriptions.map((sub) => {
        const status = subscriptionStatus(sub.status);
        const renewSoon = sub.status === "activa" && sub.renewal_date && sub.renewal_date <= addDays(today, 30);
        const monthsLeft = sub.renewal_date ? Math.max(0, Math.round(daysBetween(today, sub.renewal_date) / 30.4)) : null;
        return (
          <li key={sub.id} className="px-6 py-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="min-w-0 flex-1 basis-56">
                {showClient && (
                  <Link href={`/crm/clientes/${sub.client_id}`} className="block truncate text-sm font-semibold hover:text-crm-link">
                    {sub.client_name}
                  </Link>
                )}
                <p className={`truncate text-sm ${showClient ? "text-crm-muted" : "font-medium"}`}>{sub.name}</p>
                <p className={`mt-0.5 text-xs ${renewSoon ? "font-semibold text-crm-hot" : "text-crm-muted"}`}>
                  {sub.status === "pendiente"
                    ? sub.project_id
                      ? "Empieza a contar cuando entregues el proyecto"
                      : "Sin fecha de inicio"
                    : sub.renewal_date
                      ? `${renewSoon ? "Renovar: " : "Compromiso hasta el "}${shortDate(sub.renewal_date)} ${sub.renewal_date.slice(0, 4)}${
                          !renewSoon && monthsLeft !== null ? ` · quedan ${monthsLeft} meses` : ""
                        }`
                      : ""}
                  {sub.start_date && ` · desde ${shortDate(sub.start_date)} ${sub.start_date.slice(0, 4)}`}
                </p>
              </div>
              <p className="w-28 text-right font-medium tabular-nums">{formatMoney(sub.amount)}/mes</p>
              <Pill label={status.label} className={status.className} />
            </div>
            <form action={subscriptionAction} className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <input type="hidden" name="id" value={sub.id} />
              {sub.status === "pendiente" && (
                <>
                  <input name="start_date" type="date" defaultValue={today} className="crm-input !w-auto !py-1 text-xs" aria-label="Fecha de inicio" />
                  <button name="op" value="activar" className="crm-btn !px-3 !py-1 text-xs">
                    Activar ya
                  </button>
                </>
              )}
              {sub.status === "activa" && (
                <>
                  <button name="op" value="renovar" className={`${renewSoon ? "crm-btn-primary" : "crm-btn"} !px-3 !py-1 text-xs`}>
                    Renovar 12 meses
                  </button>
                  <button name="op" value="pausar" className="px-2 py-1 text-crm-muted hover:text-crm-text">
                    Pausar
                  </button>
                </>
              )}
              {sub.status === "pausada" && (
                <button name="op" value="reanudar" className="crm-btn !px-3 !py-1 text-xs">
                  Reanudar
                </button>
              )}
              {sub.status !== "cancelada" && (
                <button name="op" value="cancelar" className="px-2 py-1 text-crm-muted hover:text-crm-hot">
                  Cancelar
                </button>
              )}
              <details className="ml-auto">
                <summary className="cursor-pointer list-none px-2 py-1 text-crm-muted hover:text-crm-text">Cambiar importe</summary>
                <div className="mt-2 flex gap-2">
                  <input name="amount" type="number" min="1" step="0.01" defaultValue={sub.amount} className="crm-input !w-28 !py-1 text-xs" aria-label="Nuevo importe" />
                  <button name="op" value="importe" className="crm-btn !px-3 !py-1 text-xs">
                    Guardar
                  </button>
                  <button name="op" value="borrar" className="crm-btn-danger">
                    Borrar
                  </button>
                </div>
              </details>
            </form>
          </li>
        );
      })}
    </ul>
  );
}
