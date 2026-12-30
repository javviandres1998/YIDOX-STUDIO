"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { markReviewedAction, resetTextAction, saveTextAction, translateTextAction } from "@/app/crm/texts-actions";
import type { TextRow } from "@/lib/site-texts";
import type { Locale } from "@/i18n/config";

const LANGS: { id: Locale; label: string }[] = [
  { id: "es", label: "Español" },
  { id: "ca", label: "Català" },
  { id: "en", label: "English" },
];

function rowsFor(text: string) {
  return Math.min(18, Math.max(2, Math.ceil(text.length / 60) + text.split("\n").length - 1));
}

function LangCell({ row, lang, spanish }: { row: TextRow; lang: Locale; spanish: string }) {
  const router = useRouter();
  const saved = row.overrides[lang] ?? row.defaults[lang];
  const [value, setValue] = useState(saved);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const dirty = value !== saved;
  const changed = row.overrides[lang] !== undefined && row.overrides[lang] !== row.defaults[lang];
  const review = row.review.includes(lang);
  const label = LANGS.find((item) => item.id === lang)!.label;

  const run = (action: () => Promise<{ ok: boolean; error?: string; value?: string }>, done: string, after?: (value?: string) => void) =>
    startTransition(async () => {
      setMessage(null);
      const result = await action();
      if (!result.ok) {
        setMessage({ kind: "error", text: result.error ?? "No se ha podido hacer." });
        return;
      }
      after?.(result.value);
      setMessage({ kind: "ok", text: done });
      router.refresh();
    });

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-crm-muted">{label}</span>
        <span className="flex gap-1.5">
          {review && (
            <span className="rounded-full bg-crm-warn/15 px-2 py-0.5 text-[11px] font-semibold text-crm-warn ring-1 ring-inset ring-crm-warn/40">
              Revisar traducción
            </span>
          )}
          {changed && !review && (
            <span className="rounded-full bg-brand-teal/15 px-2 py-0.5 text-[11px] font-semibold text-crm-positive ring-1 ring-inset ring-brand-teal/40">
              Cambiado
            </span>
          )}
        </span>
      </div>
      <textarea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        rows={rowsFor(value)}
        lang={lang}
        aria-label={`${row.path} en ${label}`}
        className={`crm-input min-h-0 resize-y text-sm leading-relaxed ${review ? "border-crm-warn" : ""}`}
      />
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={!dirty || pending}
          onClick={() => run(() => saveTextAction({ path: row.path, lang, value }), "Guardado")}
          className="crm-btn-primary px-3 py-1 text-xs disabled:opacity-40"
        >
          Guardar
        </button>
        {lang !== "es" && (
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              run(
                () => translateTextAction({ path: row.path, lang, value: spanish }),
                "Traducción propuesta: revísala y pulsa Guardar",
                (translated) => translated && setValue(translated)
              )
            }
            className="crm-btn px-3 py-1 text-xs"
          >
            Traducir con IA
          </button>
        )}
        {review && !dirty && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => markReviewedAction({ path: row.path, lang }), "Marcada como revisada")}
            className="crm-btn px-3 py-1 text-xs"
          >
            Está bien así
          </button>
        )}
        {dirty && (
          <button type="button" disabled={pending} onClick={() => setValue(saved)} className="crm-btn px-3 py-1 text-xs">
            Deshacer
          </button>
        )}
        {changed && !dirty && (
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (!confirm(`¿Volver al texto original en ${label}?`)) return;
              run(() => resetTextAction({ path: row.path, lang }), "Texto original recuperado", () => setValue(row.defaults[lang]));
            }}
            className="crm-btn px-3 py-1 text-xs"
          >
            Volver al original
          </button>
        )}
        {pending && <span className="text-xs text-crm-muted">Un momento…</span>}
        {message && !pending && (
          <span role="status" className={`text-xs ${message.kind === "ok" ? "text-crm-positive" : "text-crm-hot"}`}>
            {message.text}
          </span>
        )}
      </div>
    </div>
  );
}

export function TextRowEditor({ row, label }: { row: TextRow; label: string }) {
  const spanish = row.overrides.es ?? row.defaults.es;
  return (
    <li className="crm-card flex flex-col gap-3 p-4">
      <p className="font-mono text-[11px] text-crm-muted">{label}</p>
      <div className="grid gap-4 lg:grid-cols-3">
        {LANGS.map((item) => (
          <LangCell key={item.id} row={row} lang={item.id} spanish={spanish} />
        ))}
      </div>
    </li>
  );
}
