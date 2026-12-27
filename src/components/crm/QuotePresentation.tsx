import { YidoxLogo } from "@/components/YidoxLogo";
import { computeTotals, formatMoney, VAT_RATE, type QuoteData, type QuoteLine } from "@/lib/quote";
import { siteConfig } from "@/lib/site-config";

type Props = {
  quote: QuoteData;
  date?: string;
  number?: number | null;
  /** Para quitar una línea en directo desde el modo presentación. */
  onRemoveLine?: (id: string) => void;
};

function LinesTable({ title, lines, monthly, onRemoveLine }: { title: string; lines: QuoteLine[]; monthly?: boolean; onRemoveLine?: Props["onRemoveLine"] }) {
  if (lines.length === 0) return null;
  return (
    <section className="mt-10 break-inside-avoid">
      <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-muted">{title}</h2>
      <ul className="mt-3 divide-y divide-black/8 border-y border-black/8">
        {lines.map((line) => (
          <li key={line.id} className="group flex items-start gap-4 py-4">
            <div className="min-w-0 flex-1">
              <p className="font-medium">
                {line.name}
                {line.qty !== 1 && <span className="ml-2 text-sm font-normal text-brand-muted">× {line.qty}</span>}
              </p>
              {line.description && <p className="mt-1 text-sm leading-relaxed text-brand-muted">{line.description}</p>}
            </div>
            <p className="whitespace-nowrap font-heading text-lg">
              {formatMoney(line.qty * line.price)}
              {monthly && <span className="text-sm text-brand-muted">/mes</span>}
            </p>
            {onRemoveLine && (
              <button
                type="button"
                onClick={() => onRemoveLine(line.id)}
                className="yx-no-print -mr-2 rounded-full px-2 text-brand-muted opacity-0 transition-opacity hover:text-[#c2410c] group-hover:opacity-100"
                aria-label={`Quitar ${line.name}`}
              >
                ✕
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** El presupuesto tal y como lo ve el cliente: en pantalla (modo presentación) y en PDF. */
export function QuotePresentation({ quote, date, number, onRemoveLine }: Props) {
  const totals = computeTotals(quote);
  const oneTime = quote.lines.filter((line) => line.billing === "unico");
  const monthly = quote.lines.filter((line) => line.billing === "mensual");
  const vatLabel = `IVA (${Math.round(VAT_RATE * 100)} %)`;
  const discountLabel = quote.discountType === "pct" ? `Descuento (${quote.discountValue} %)` : "Descuento";

  return (
    <article className="mx-auto max-w-3xl bg-white px-8 py-10 sm:px-14 sm:py-14 print:max-w-none print:px-0 print:py-0">
      <header className="flex flex-wrap items-start justify-between gap-6">
        <YidoxLogo variant="light" layout="horizontal" tagline className="h-12 w-auto" />
        <div className="text-right text-sm text-brand-muted">
          <p className="font-medium text-brand-ink">Propuesta{number ? ` nº ${number}` : ""}</p>
          {date && <p>{date}</p>}
        </div>
      </header>

      <div className="mt-12">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-1.5 w-10 rounded-full bg-brand-coral" />
          <span className="h-1.5 w-10 rounded-full bg-brand-teal" />
          <span className="h-1.5 w-10 rounded-full bg-brand-indigo" />
        </div>
        <h1 className="mt-5 text-balance font-heading text-4xl font-medium leading-tight tracking-tight">{quote.title || "Propuesta"}</h1>
        {(quote.clientName || quote.clientCompany) && (
          <p className="mt-3 text-lg text-brand-muted">
            Para {[quote.clientName, quote.clientCompany].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>

      {quote.lines.length === 0 && (
        <p className="mt-12 rounded-2xl border border-dashed border-black/15 px-6 py-10 text-center text-brand-muted">
          Añade servicios para ir montando la propuesta.
        </p>
      )}

      <LinesTable title="Proyecto · pago único" lines={oneTime} onRemoveLine={onRemoveLine} />
      <LinesTable title="Cuota mensual" lines={monthly} monthly onRemoveLine={onRemoveLine} />

      {quote.lines.length > 0 && (
        <section className="mt-10 break-inside-avoid rounded-3xl bg-brand-paper p-6 sm:p-8 print:bg-white print:p-0">
          {oneTime.length > 0 && (
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-brand-muted">Subtotal proyecto</dt>
                <dd>{formatMoney(totals.oneTimeSubtotal)}</dd>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between font-medium text-[#c2410c]">
                  <dt>{discountLabel}</dt>
                  <dd>−{formatMoney(totals.discount)}</dd>
                </div>
              )}
              {quote.includeVat && (
                <div className="flex justify-between">
                  <dt className="text-brand-muted">{vatLabel}</dt>
                  <dd>{formatMoney(totals.oneTimeVat)}</dd>
                </div>
              )}
              <div className="mt-3 flex items-end justify-between border-t border-black/10 pt-4">
                <dt className="font-heading text-lg">Total proyecto{quote.includeVat ? "" : " (sin IVA)"}</dt>
                <dd className="text-right">
                  {totals.discount > 0 && (
                    <s className="block text-sm text-brand-muted">
                      {formatMoney(totals.oneTimeSubtotal * (quote.includeVat ? 1 + VAT_RATE : 1))}
                    </s>
                  )}
                  <span className="font-heading text-4xl font-medium tracking-tight">{formatMoney(totals.oneTimeTotal)}</span>
                </dd>
              </div>
              {totals.discount > 0 && (
                <p className="mt-2 text-right">
                  <span className="rounded-full bg-brand-accent px-3 py-1 text-xs font-bold text-brand-ink">
                    Ahorras {formatMoney(totals.discount * (quote.includeVat ? 1 + VAT_RATE : 1))}
                  </span>
                </p>
              )}
            </dl>
          )}
          {monthly.length > 0 && (
            <div className={`flex items-end justify-between ${oneTime.length > 0 ? "mt-6 border-t border-black/10 pt-4" : ""}`}>
              <p className="font-heading text-lg">Cuota mensual{quote.includeVat ? "" : " (sin IVA)"}</p>
              <p className="font-heading text-3xl font-medium">
                {formatMoney(totals.monthlyTotal)}
                <span className="text-base text-brand-muted">/mes</span>
              </p>
            </div>
          )}
        </section>
      )}

      {quote.notes && (
        <section className="mt-10 break-inside-avoid">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-muted">Notas</h2>
          <p className="mt-3 whitespace-pre-line leading-relaxed">{quote.notes}</p>
        </section>
      )}

      <section className="mt-10 break-inside-avoid text-sm leading-relaxed text-brand-muted">
        <p>
          Pago: 50 % al aceptar la propuesta y 50 % a la entrega.
          {monthly.length > 0 && " La cuota mensual se cobra mes a mes desde la entrega y es obligatoria durante el primer año."}
        </p>
      </section>

      <footer className="mt-12 flex flex-wrap justify-between gap-4 border-t border-black/10 pt-6 text-xs text-brand-muted">
        <span>
          {siteConfig.legal.holder} · NIF {siteConfig.legal.nif}
        </span>
        <span>
          {siteConfig.contact.email} · {siteConfig.contact.phone} · {siteConfig.domain.replace("https://", "")}
        </span>
      </footer>
    </article>
  );
}
