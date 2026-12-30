"use client";

import Link from "next/link";
import { useOptimistic, useRef, useState, useTransition } from "react";
import { LEAD_STATUSES } from "@/data/crm";
import { moveLeadAction } from "@/app/crm/actions";
import { formatMoney } from "@/lib/quote";

export type BoardCard = {
  id: number;
  status: string;
  clientName: string;
  title: string;
  valueOnce: number;
  valueMonthly: number;
  daysInStage: number;
  expectedClose: string | null;
  overdue: boolean;
  source: string;
  lang: string;
};

type Move = { id: number; status: string; index: number };

function applyMove(cards: BoardCard[], move: Move) {
  const card = cards.find((item) => item.id === move.id);
  if (!card) return cards;
  const rest = cards.filter((item) => item.id !== move.id);
  const column = rest.filter((item) => item.status === move.status);
  const before = column[move.index];
  const moved = { ...card, status: move.status, daysInStage: card.status === move.status ? card.daysInStage : 0 };
  const at = before ? rest.indexOf(before) : rest.length;
  return [...rest.slice(0, at), moved, ...rest.slice(at)];
}

export function PipelineBoard({ cards }: { cards: BoardCard[] }) {
  const [optimistic, addMove] = useOptimistic(cards, applyMove);
  const [, startTransition] = useTransition();
  const [dragging, setDragging] = useState<number | null>(null);
  const [target, setTarget] = useState<{ status: string; index: number } | null>(null);
  const columnRefs = useRef<Record<string, HTMLOListElement | null>>({});

  const move = (id: number, status: string, index: number) => {
    const card = optimistic.find((item) => item.id === id);
    if (!card) return;
    let lostReason: string | undefined;
    if (status === "perdido" && card.status !== "perdido") {
      const answer = window.prompt(`¿Por qué se ha perdido «${card.clientName}»? (opcional)`);
      if (answer === null) return;
      lostReason = answer.trim() || undefined;
    }
    const next = applyMove(optimistic, { id, status, index });
    startTransition(async () => {
      addMove({ id, status, index });
      await moveLeadAction({ id, status, lostReason, orderedIds: next.filter((item) => item.status === status).map((item) => item.id) });
    });
  };

  /** Posición dentro de la columna según la altura del cursor. */
  const indexAt = (status: string, clientY: number) => {
    const list = columnRefs.current[status];
    if (!list) return 0;
    const items = [...list.querySelectorAll<HTMLElement>("[data-card]")].filter((element) => Number(element.dataset.card) !== dragging);
    const index = items.findIndex((element) => {
      const box = element.getBoundingClientRect();
      return clientY < box.top + box.height / 2;
    });
    return index === -1 ? items.length : index;
  };

  return (
    <div className="-mx-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10">
      <div className="grid min-w-max auto-cols-[minmax(250px,1fr)] grid-flow-col gap-4">
        {LEAD_STATUSES.map((stage) => {
          const column = optimistic.filter((card) => card.status === stage.id);
          const once = column.reduce((sum, card) => sum + card.valueOnce, 0);
          const monthly = column.reduce((sum, card) => sum + card.valueMonthly, 0);
          const isTarget = target?.status === stage.id && dragging !== null;
          const closed = stage.id === "ganado" || stage.id === "perdido";
          return (
            <section
              key={stage.id}
              aria-label={stage.label}
              onDragOver={(event) => {
                if (dragging === null) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                const index = indexAt(stage.id, event.clientY);
                if (target?.status !== stage.id || target.index !== index) setTarget({ status: stage.id, index });
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node)) setTarget(null);
              }}
              onDrop={(event) => {
                event.preventDefault();
                if (dragging !== null) move(dragging, stage.id, indexAt(stage.id, event.clientY));
                setDragging(null);
                setTarget(null);
              }}
              className={`flex w-full flex-col rounded-2xl border p-2 transition-colors ${
                isTarget ? "border-crm-link/50 bg-brand-indigo/5" : "border-transparent bg-crm-text/[0.035]"
              }`}
            >
              <header className="px-2 pb-3 pt-2">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${stage.dot}`} aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-crm-text">{stage.label}</h2>
                  <span className="rounded-full bg-crm-text/[0.07] px-2 py-0.5 text-xs font-medium tabular-nums text-crm-muted">{column.length}</span>
                </div>
                <p className="mt-1 text-xs tabular-nums text-crm-muted">
                  {formatMoney(once)}
                  {monthly > 0 && ` · ${formatMoney(monthly)}/mes`}
                  {closed && <span className="opacity-70"> · 30 días</span>}
                </p>
              </header>

              <ol
                ref={(element) => {
                  columnRefs.current[stage.id] = element;
                }}
                className="flex min-h-24 flex-1 flex-col gap-2"
              >
                {column.map((card) => (
                  <li key={card.id} data-card={card.id}>
                    {isTarget && card.id !== dragging && target.index === column.filter((item) => item.id !== dragging).indexOf(card) && <DropMarker />}
                    <article
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", String(card.id));
                        setDragging(card.id);
                      }}
                      onDragEnd={() => {
                        setDragging(null);
                        setTarget(null);
                      }}
                      className={`group relative cursor-grab rounded-xl border border-crm-line bg-crm-surface p-3.5 shadow-[var(--crm-shadow)] transition active:cursor-grabbing ${
                        dragging === card.id ? "opacity-40" : "hover:border-crm-link/40"
                      }`}
                    >
                      <Link href={`/crm/embudo/${card.id}`} className="block after:absolute after:inset-0" draggable={false}>
                        <p className="flex items-center gap-1.5 text-sm font-semibold text-crm-text">
                          <span className="truncate">{card.clientName}</span>
                          {card.lang !== "es" && (
                            <span title={card.lang === "en" ? "Llegó desde la web en inglés" : "Llegó desde la web en catalán"} className="shrink-0 rounded bg-crm-sunken px-1 py-px text-[10px] font-semibold uppercase text-crm-muted ring-1 ring-inset ring-crm-line">
                              {card.lang}
                            </span>
                          )}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-crm-muted">{card.title}</p>
                      </Link>
                      <div className="mt-3 flex items-end justify-between gap-2">
                        <p className="text-sm font-medium tabular-nums text-crm-text">
                          {card.valueOnce > 0 ? formatMoney(card.valueOnce) : <span className="text-crm-muted">Sin valor</span>}
                          {card.valueMonthly > 0 && <span className="ml-1 text-xs font-normal text-crm-muted">+{formatMoney(card.valueMonthly)}/mes</span>}
                        </p>
                        <p
                          className={`text-[11px] tabular-nums ${card.overdue ? "font-semibold text-crm-hot" : "text-crm-muted"}`}
                          title={card.expectedClose ? `Cierre previsto: ${card.expectedClose}` : "Días en esta fase"}
                        >
                          {card.overdue ? "Cierre vencido" : card.daysInStage === 0 ? "Hoy" : `${card.daysInStage} d`}
                        </p>
                      </div>
                      <label className="relative z-10 mt-3 block md:hidden md:group-hover:block md:group-focus-within:block">
                        <span className="sr-only">Mover a otra fase</span>
                        <select
                          value={card.status}
                          onChange={(event) => move(card.id, event.target.value, 0)}
                          className="w-full rounded-lg border border-crm-line bg-crm-sunken px-2 py-1 text-xs text-crm-muted"
                        >
                          {LEAD_STATUSES.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.id === card.status ? `En: ${option.label}` : `Mover a ${option.label}`}
                            </option>
                          ))}
                        </select>
                      </label>
                    </article>
                  </li>
                ))}
                {isTarget && target.index >= column.filter((card) => card.id !== dragging).length && <DropMarker />}
                {column.length === 0 && !isTarget && (
                  <li className="rounded-xl border border-dashed border-crm-line px-3 py-6 text-center text-xs text-crm-muted">Arrastra aquí</li>
                )}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function DropMarker() {
  return <div className="mb-2 h-1 rounded-full bg-brand-indigo/60" aria-hidden="true" />;
}
