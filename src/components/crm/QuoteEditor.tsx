"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveQuoteAction } from "@/app/crm/actions";
import { computeTotals, formatMoney, newLineId, type QuoteData, type QuoteLine } from "@/lib/quote";
import type { CatalogService, LeadOption } from "@/lib/quotes-db";
import { QuotePresentation } from "@/components/crm/QuotePresentation";

type Props = {
  quoteId: number | null;
  initial: QuoteData;
  catalog: CatalogService[];
  leads: LeadOption[];
  date: string;
};

function serviceToLine(service: CatalogService): QuoteLine {
  return { id: newLineId(), name: service.name, description: service.description, qty: 1, price: service.price, billing: service.billing };
}

function CatalogPicker({ catalog, onAdd, dark }: { catalog: CatalogService[]; onAdd: (service: CatalogService) => void; dark?: boolean }) {
  const categories = [...new Set(catalog.map((service) => service.category))];
  return (
    <div className="flex flex-col gap-4">
      {categories.map((category) => (
        <div key={category}>
          <p className={`text-xs font-semibold uppercase tracking-wider ${dark ? "text-white/50" : "text-brand-muted"}`}>{category}</p>
          <ul className="mt-2 flex flex-col gap-1">
            {catalog
              .filter((service) => service.category === category)
              .map((service) => (
                <li key={service.id}>
                  <button
                    type="button"
                    onClick={() => onAdd(service)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                      dark ? "hover:bg-white/10" : "hover:bg-brand-mist"
                    }`}
                  >
                    <span className={`flex h-6 w-6 flex-none items-center justify-center rounded-full text-base ${dark ? "bg-white/10" : "bg-brand-accent/15 text-[#c2410c]"}`}>
                      +
                    </span>
                    <span className="min-w-0 flex-1 truncate">{service.name}</span>
                    <span className={`whitespace-nowrap text-xs ${dark ? "text-white/60" : "text-brand-muted"}`}>
                      {service.price > 0 ? `${formatMoney(service.price)}${service.billing === "mensual" ? "/mes" : ""}` : "a valorar"}
                    </span>
                  </button>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function DiscountControl({
  quote,
  update,
  dark,
}: {
  quote: QuoteData;
  update: (patch: Partial<QuoteData>) => void;
  dark?: boolean;
}) {
  const toggle = (type: QuoteData["discountType"]) =>
    `rounded-full px-3 py-1 text-xs font-semibold ${
      quote.discountType === type ? "bg-brand-accent text-brand-ink" : dark ? "text-white/70 hover:bg-white/10" : "text-brand-muted hover:bg-black/5"
    }`;
  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        min={0}
        step={quote.discountType === "pct" ? 1 : 10}
        value={quote.discountValue || ""}
        placeholder="0"
        onChange={(event) => update({ discountValue: Math.max(0, Number(event.target.value) || 0) })}
        className="crm-input w-24 text-right font-heading text-lg"
        aria-label="Descuento"
      />
      <div className={`flex rounded-full p-0.5 ring-1 ring-inset ${dark ? "ring-white/20" : "ring-black/10"}`}>
        <button type="button" onClick={() => update({ discountType: "pct" })} className={toggle("pct")}>
          %
        </button>
        <button type="button" onClick={() => update({ discountType: "eur" })} className={toggle("eur")}>
          €
        </button>
      </div>
    </div>
  );
}

/**
 * Calculadora de proyectos: añades servicios del catálogo o líneas libres,
 * pones un descuento y lo enseñas al cliente en modo presentación.
 */
export function QuoteEditor({ quoteId, initial, catalog, leads, date }: Props) {
  const router = useRouter();
  const [quote, setQuote] = useState<QuoteData>(initial);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(initial));
  const [error, setError] = useState<string | null>(null);
  const [presenting, setPresenting] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [isSaving, startSaving] = useTransition();

  const totals = useMemo(() => computeTotals(quote), [quote]);
  const dirty = JSON.stringify(quote) !== savedSnapshot;

  const update = (patch: Partial<QuoteData>) => setQuote((current) => ({ ...current, ...patch }));
  const updateLine = (id: string, patch: Partial<QuoteLine>) =>
    setQuote((current) => ({ ...current, lines: current.lines.map((line) => (line.id === id ? { ...line, ...patch } : line)) }));
  const removeLine = (id: string) => setQuote((current) => ({ ...current, lines: current.lines.filter((line) => line.id !== id) }));
  const addService = (service: CatalogService) => setQuote((current) => ({ ...current, lines: [...current.lines, serviceToLine(service)] }));
  const addBlankLine = () =>
    setQuote((current) => ({
      ...current,
      lines: [...current.lines, { id: newLineId(), name: "", description: "", qty: 1, price: 0, billing: "unico" }],
    }));
  const moveLine = (index: number, direction: -1 | 1) =>
    setQuote((current) => {
      const lines = [...current.lines];
      const target = index + direction;
      if (target < 0 || target >= lines.length) return current;
      [lines[index], lines[target]] = [lines[target], lines[index]];
      return { ...current, lines };
    });

  const save = (then?: (id: number) => void) => {
    setError(null);
    startSaving(async () => {
      const result = await saveQuoteAction({ ...quote, id: quoteId });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSavedSnapshot(JSON.stringify(quote));
      if (then) then(result.id);
      else if (!quoteId) router.replace(`/crm/presupuestos/${result.id}`);
      else router.refresh();
    });
  };

  const openPdf = () => {
    const open = (id: number) => window.open(`/crm/presentar/${id}?imprimir=1`, "_blank", "noopener");
    if (quoteId && !dirty) open(quoteId);
    else
      save((id) => {
        open(id);
        if (!quoteId) router.replace(`/crm/presupuestos/${id}`);
      });
  };

  const startPresenting = () => {
    setPresenting(true);
    document.documentElement.requestFullscreen?.().catch(() => {});
  };
  const stopPresenting = () => {
    setPresenting(false);
    setShowPicker(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };

  const selectedLead = leads.find((lead) => lead.id === quote.leadId);

  return (
    <>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem] [&>*]:min-w-0">
        {/* -------------------------------------------------- Columna izquierda */}
        <div className="flex min-w-0 flex-col gap-6">
          <section className="crm-card grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm font-medium sm:col-span-2">
              Título de la propuesta
              <input
                value={quote.title}
                onChange={(event) => update({ title: event.target.value })}
                placeholder="Ej.: Web + CRM para Peluquería Marta"
                className="crm-input font-heading text-lg"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Cliente
              <input value={quote.clientName} onChange={(event) => update({ clientName: event.target.value })} placeholder="Nombre" className="crm-input" />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Empresa
              <input value={quote.clientCompany} onChange={(event) => update({ clientCompany: event.target.value })} placeholder="Empresa" className="crm-input" />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium sm:col-span-2">
              Guardar en la ficha de
              <select
                value={quote.leadId ?? ""}
                onChange={(event) => {
                  const leadId = event.target.value ? Number(event.target.value) : null;
                  const lead = leads.find((item) => item.id === leadId);
                  update({
                    leadId,
                    ...(lead && !quote.clientName ? { clientName: lead.name, clientCompany: lead.company ?? "" } : {}),
                  });
                }}
                className="crm-input"
              >
                <option value="">Sin vincular a una solicitud</option>
                {leads.map((lead) => (
                  <option key={lead.id} value={lead.id}>
                    {lead.name}
                    {lead.company ? ` · ${lead.company}` : ""}
                  </option>
                ))}
              </select>
              {selectedLead && <span className="text-xs font-normal text-brand-muted">El presupuesto aparecerá en su ficha.</span>}
            </label>
          </section>

          <section className="crm-card !p-0">
            <div className="flex items-center justify-between px-6 pt-5">
              <h2 className="font-heading text-lg font-medium">Servicios</h2>
              <button type="button" onClick={addBlankLine} className="crm-btn !py-1.5">
                + Línea libre
              </button>
            </div>
            {quote.lines.length === 0 ? (
              <p className="m-6 rounded-2xl border border-dashed border-black/15 px-6 py-10 text-center text-sm text-brand-muted">
                Añade servicios desde el catálogo de la derecha o crea una línea libre.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-black/5 border-t border-black/5">
                {quote.lines.map((line, index) => (
                  <li key={line.id} className="grid grid-cols-2 gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_5rem_7rem_7rem_auto] sm:px-6">
                    <div className="col-span-2 flex flex-col gap-2 sm:col-span-1">
                      <input
                        value={line.name}
                        onChange={(event) => updateLine(line.id, { name: event.target.value })}
                        placeholder="Nombre del servicio"
                        className="crm-input font-medium"
                        aria-label="Servicio"
                      />
                      <input
                        value={line.description}
                        onChange={(event) => updateLine(line.id, { description: event.target.value })}
                        placeholder="Descripción (opcional)"
                        className="crm-input !py-1.5 text-xs text-brand-muted"
                        aria-label="Descripción"
                      />
                    </div>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={line.qty}
                      onChange={(event) => updateLine(line.id, { qty: Math.max(0, Number(event.target.value) || 0) })}
                      className="crm-input self-start text-center"
                      aria-label="Cantidad"
                    />
                    <div className="relative self-start">
                      <input
                        type="number"
                        min={0}
                        step={10}
                        value={line.price}
                        onChange={(event) => updateLine(line.id, { price: Math.max(0, Number(event.target.value) || 0) })}
                        className="crm-input pr-7 text-right"
                        aria-label="Precio sin IVA"
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-brand-muted">€</span>
                    </div>
                    <select
                      value={line.billing}
                      onChange={(event) => updateLine(line.id, { billing: event.target.value as QuoteLine["billing"] })}
                      className="crm-input self-start"
                      aria-label="Tipo de pago"
                    >
                      <option value="unico">Único</option>
                      <option value="mensual">Al mes</option>
                    </select>
                    <div className="flex items-start gap-0.5 self-start pt-1">
                      <button type="button" onClick={() => moveLine(index, -1)} disabled={index === 0} className="rounded p-1 text-brand-muted hover:text-brand-ink disabled:opacity-25" aria-label="Subir línea">
                        ↑
                      </button>
                      <button type="button" onClick={() => moveLine(index, 1)} disabled={index === quote.lines.length - 1} className="rounded p-1 text-brand-muted hover:text-brand-ink disabled:opacity-25" aria-label="Bajar línea">
                        ↓
                      </button>
                      <button type="button" onClick={() => removeLine(line.id)} className="rounded p-1 text-brand-muted hover:text-[#c2410c]" aria-label="Quitar línea">
                        ✕
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="crm-card">
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Notas para el cliente
              <textarea
                value={quote.notes}
                onChange={(event) => update({ notes: event.target.value })}
                rows={3}
                placeholder="Plazos, qué incluye, qué necesitamos de su parte…"
                className="crm-input"
              />
            </label>
          </section>
        </div>

        {/* --------------------------------------------------- Columna derecha */}
        <aside className="flex flex-col gap-6 xl:sticky xl:top-6 xl:self-start">
          <section className="crm-card">
            <h2 className="font-heading text-lg font-medium">Resumen</h2>
            <dl className="mt-4 flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-brand-muted">Proyecto</dt>
                <dd>{formatMoney(totals.oneTimeSubtotal)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-brand-muted">Descuento</dt>
                <dd>
                  <DiscountControl quote={quote} update={update} />
                </dd>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between font-medium text-[#c2410c]">
                  <dt>Ahorro</dt>
                  <dd>−{formatMoney(totals.discount)}</dd>
                </div>
              )}
              <label className="mt-1 flex items-center gap-2 text-brand-muted">
                <input type="checkbox" checked={quote.includeVat} onChange={(event) => update({ includeVat: event.target.checked })} className="h-4 w-4 accent-[#ff6b4a]" />
                Sumar IVA (21 %)
              </label>
              <div className="mt-3 flex items-end justify-between border-t border-black/10 pt-3">
                <dt className="font-medium">Total proyecto</dt>
                <dd className="font-heading text-3xl font-medium">{formatMoney(totals.oneTimeTotal)}</dd>
              </div>
              {totals.monthlyTotal > 0 && (
                <div className="flex items-end justify-between">
                  <dt className="font-medium">Cuota mensual</dt>
                  <dd className="font-heading text-xl">{formatMoney(totals.monthlyTotal)}/mes</dd>
                </div>
              )}
            </dl>

            <div className="mt-6 flex flex-col gap-2">
              <button type="button" onClick={startPresenting} className="crm-btn-primary">
                ▶ Modo presentación
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => save()} disabled={isSaving} className="crm-btn">
                  {isSaving ? "Guardando…" : dirty || !quoteId ? "Guardar" : "Guardado ✓"}
                </button>
                <button type="button" onClick={openPdf} disabled={isSaving} className="crm-btn">
                  Descargar PDF
                </button>
              </div>
              {error && <p className="text-sm text-[#c2410c]">{error}</p>}
            </div>
          </section>

          <section className="crm-card">
            <h2 className="font-heading text-lg font-medium">Catálogo</h2>
            <p className="mb-4 mt-1 text-xs text-brand-muted">Pulsa para añadir. El precio se puede cambiar en cada línea.</p>
            <CatalogPicker catalog={catalog} onAdd={addService} />
          </section>
        </aside>
      </div>

      {/* ---------------------------------------------- Modo presentación */}
      {presenting && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-brand-paper">
          <div className="sticky top-0 z-10 flex justify-end gap-2 p-4">
            <div className="flex items-center gap-2 rounded-full bg-brand-ink/90 p-1.5 pl-4 text-sm text-brand-paper shadow-xl backdrop-blur">
              <span className="hidden text-white/60 sm:inline">Descuento</span>
              <DiscountControl quote={quote} update={update} dark />
              <button type="button" onClick={() => setShowPicker((value) => !value)} className="rounded-full bg-white/10 px-4 py-2 font-medium hover:bg-white/20">
                + Servicio
              </button>
              <button type="button" onClick={stopPresenting} className="rounded-full px-4 py-2 text-white/70 hover:text-white">
                Salir
              </button>
            </div>
          </div>
          {showPicker && (
            <div className="fixed right-4 top-20 z-20 max-h-[70vh] w-80 overflow-y-auto rounded-3xl bg-brand-ink p-4 text-brand-paper shadow-2xl">
              <CatalogPicker
                catalog={catalog}
                dark
                onAdd={(service) => {
                  addService(service);
                  setShowPicker(false);
                }}
              />
            </div>
          )}
          <div className="px-4 pb-16">
            <div className="mx-auto max-w-3xl overflow-hidden rounded-[2rem] shadow-2xl shadow-brand-indigo/10">
              <QuotePresentation quote={quote} date={date} number={quoteId} onRemoveLine={removeLine} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
