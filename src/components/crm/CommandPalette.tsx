"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { searchCrmAction, type SearchResult } from "@/app/crm/actions";

type Page = { href: string; label: string };

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** Buscador rápido del CRM: ⌘K / Ctrl+K o la lupa. Clientes, oportunidades, presupuestos, proyectos y pantallas. */
export function CommandPalette({ open, onClose, pages }: { open: boolean; onClose: () => void; pages: Page[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  const matchedPages = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return [];
    return pages.filter((page) => normalize(page.label).includes(q)).map((page) => ({ group: "Pantallas", href: page.href, title: page.label, detail: "" }));
  }, [pages, query]);

  const items = [...matchedPages, ...results];

  const search = (value: string) => {
    setQuery(value);
    setActive(0);
    latest.current = value;
    if (timer.current) clearTimeout(timer.current);
    if (value.trim().length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    timer.current = setTimeout(async () => {
      try {
        const found = await searchCrmAction(value);
        if (latest.current === value) setResults(found);
      } finally {
        if (latest.current === value) setLoading(false);
      }
    }, 180);
  };

  const close = () => {
    onClose();
    setQuery("");
    setResults([]);
    setActive(0);
  };

  const go = (href: string) => {
    close();
    router.push(href);
  };

  if (!open) return null;

  let lastGroup = "";
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm" onMouseDown={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Buscar en el CRM"
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-crm-line bg-crm-surface text-crm-text shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-crm-line px-4">
          <svg viewBox="0 0 24 24" className="h-5 w-5 flex-none text-crm-muted" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
          </svg>
          <input
            ref={input}
            value={query}
            onChange={(event) => search(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") close();
              else if (event.key === "ArrowDown") {
                event.preventDefault();
                setActive((value) => Math.min(value + 1, items.length - 1));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActive((value) => Math.max(value - 1, 0));
              } else if (event.key === "Enter" && items[active]) {
                event.preventDefault();
                go(items[active].href);
              }
            }}
            placeholder="Busca un cliente, proyecto, presupuesto…"
            aria-label="Buscar"
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-crm-muted"
          />
          <kbd className="hidden rounded-md border border-crm-line px-1.5 py-0.5 text-[11px] text-crm-muted sm:block">esc</kbd>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {query.trim().length < 2 && matchedPages.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-crm-muted">Escribe al menos 2 letras: nombre, email, teléfono, población…</p>
          ) : items.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-crm-muted">{loading ? "Buscando…" : "Sin resultados."}</p>
          ) : (
            <ul role="listbox" aria-label="Resultados">
              {items.map((item, index) => {
                const header = item.group !== lastGroup ? item.group : null;
                lastGroup = item.group;
                return (
                  <li key={`${item.group}-${item.href}`}>
                    {header && <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-crm-muted">{header}</p>}
                    <button
                      type="button"
                      role="option"
                      aria-selected={index === active}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => go(item.href)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left ${index === active ? "bg-crm-sunken" : ""}`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{item.title}</span>
                        {item.detail && <span className="block truncate text-xs text-crm-muted">{item.detail}</span>}
                      </span>
                      {index === active && <span className="text-xs text-crm-muted">↵</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
