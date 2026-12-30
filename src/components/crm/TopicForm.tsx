"use client";

import { useActionState, useEffect } from "react";
import { saveTopicAction, type TopicState } from "@/app/crm/blog-actions";

type Topic = { id?: number; title: string; keyword: string; sector: string | null; angle: string };

/** Formulario para añadir o editar un tema de la cola del blog. */
export function TopicForm({ topic, sectors, onDone }: { topic?: Topic; sectors: { id: string; label: string }[]; onDone?: () => void }) {
  const [state, action, pending] = useActionState<TopicState, FormData>(saveTopicAction, null);

  // React vacía el formulario solo al guardar; al editar, se cierra.
  useEffect(() => {
    if (state?.ok) onDone?.();
  }, [state, onDone]);

  return (
    <form action={action} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {topic?.id ? <input type="hidden" name="id" value={topic.id} /> : null}
      <label className="block sm:col-span-2">
        <span className="crm-label">Título de trabajo</span>
        <input name="title" defaultValue={topic?.title} required minLength={10} maxLength={140} className="crm-input mt-1.5" placeholder="¿Cuánto cuesta…? / Cómo… / Qué es…" />
      </label>
      <label className="block">
        <span className="crm-label">Búsqueda de Google</span>
        <input name="keyword" defaultValue={topic?.keyword} required minLength={3} maxLength={100} className="crm-input mt-1.5" placeholder="lo que escribe la gente en Google" />
      </label>
      <label className="block">
        <span className="crm-label">Sector</span>
        <select name="sector" defaultValue={topic?.sector ?? "general"} className="crm-input mt-1.5">
          {sectors.map((sector) => (
            <option key={sector.id} value={sector.id}>
              {sector.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block sm:col-span-2">
        <span className="crm-label">Enfoque (opcional)</span>
        <textarea name="angle" defaultValue={topic?.angle} rows={2} maxLength={1000} className="crm-input mt-1.5" placeholder="Qué debe explicar, qué caso real usar, qué pack mencionar…" />
      </label>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button className="crm-btn-primary" disabled={pending}>
          {pending ? "Guardando…" : topic?.id ? "Guardar" : "Añadir a la cola"}
        </button>
        {state?.error ? <p className="text-sm text-crm-hot">{state.error}</p> : null}
        {state?.ok && !topic?.id ? <p className="text-sm text-crm-positive">{state.ok}</p> : null}
      </div>
    </form>
  );
}
