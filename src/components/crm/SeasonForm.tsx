"use client";

import { useActionState } from "react";
import { saveSeasonAction, type SeasonFormState } from "@/app/crm/actions";

type Props = {
  slug: string;
  enabled: boolean;
  start: string;
  end: string;
  computed?: string;
};

/** Fila editable de una fecha especial: activar y cambiar días (formato día/mes). */
export function SeasonForm({ slug, enabled, start, end, computed }: Props) {
  const [state, formAction, pending] = useActionState<SeasonFormState, FormData>(saveSeasonAction, {});

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="slug" value={slug} />
      {computed ? (
        <p className="text-sm text-brand-muted">{computed}</p>
      ) : (
        <div className="flex items-center gap-2 text-sm">
          <label className="sr-only" htmlFor={`${slug}-start`}>
            Desde (día/mes)
          </label>
          <input id={`${slug}-start`} name="start" defaultValue={start} placeholder="01/12" className="crm-input w-20 text-center" />
          <span className="text-brand-muted">al</span>
          <label className="sr-only" htmlFor={`${slug}-end`}>
            Hasta (día/mes)
          </label>
          <input id={`${slug}-end`} name="end" defaultValue={end} placeholder="30/12" className="crm-input w-20 text-center" />
        </div>
      )}
      <label className="flex items-center gap-2 text-sm">
        <input name="enabled" type="checkbox" defaultChecked={enabled} className="h-4 w-4 accent-[#ff6b4a]" />
        Activa
      </label>
      <button disabled={pending} className="crm-btn !py-1.5">
        {pending ? "Guardando…" : "Guardar"}
      </button>
      {state.error && <p className="w-full text-sm text-[#c2410c]">{state.error}</p>}
      {state.saved && !pending && <p className="text-sm text-brand-teal-deep">Guardado ✓</p>}
    </form>
  );
}
