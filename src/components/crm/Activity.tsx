import Link from "next/link";
import { ACTIVITY_KINDS, activityKind } from "@/data/crm";
import type { Activity } from "@/lib/sales-db";
import { addActivityAction, deleteActivityAction } from "@/app/crm/actions";
import { formatDateTime } from "@/components/crm/ui";

/** Apuntar una nota, llamada, WhatsApp, email o reunión. */
export function ActivityForm({ clientId, leadId }: { clientId: number; leadId?: number }) {
  return (
    <form action={addActivityAction} className="flex flex-col gap-3">
      <input type="hidden" name="clientId" value={clientId} />
      {leadId && <input type="hidden" name="leadId" value={leadId} />}
      <fieldset className="flex flex-wrap gap-1.5">
        <legend className="sr-only">Tipo</legend>
        {ACTIVITY_KINDS.filter((kind) => kind.id !== "sistema").map((kind, index) => (
          <label key={kind.id} className="cursor-pointer">
            <input type="radio" name="kind" value={kind.id} defaultChecked={index === 0} className="peer sr-only" />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-crm-line px-3 py-1 text-xs text-crm-muted transition-colors peer-checked:border-crm-link peer-checked:bg-brand-indigo/10 peer-checked:text-crm-link peer-focus-visible:ring-2 peer-focus-visible:ring-brand-indigo/40">
              <span aria-hidden="true">{kind.icon}</span>
              {kind.label}
            </span>
          </label>
        ))}
      </fieldset>
      <textarea
        name="body"
        rows={3}
        required
        placeholder="Ej.: Llamado el martes, quiere verlo con su socio. Volver a llamar el lunes."
        className="crm-input"
      />
      <div>
        <button className="crm-btn">Guardar en el historial</button>
      </div>
    </form>
  );
}

/** Línea de tiempo del cliente: lo que apuntas tú y lo que hace el CRM. */
export function ActivityFeed({ items, showLead = false }: { items: Activity[]; showLead?: boolean }) {
  if (items.length === 0) return <p className="text-sm text-crm-muted">Aún no hay nada en el historial.</p>;
  return (
    <ol className="relative flex flex-col gap-5 before:absolute before:inset-y-1 before:left-[13px] before:w-px before:bg-crm-line">
      {items.map((item) => {
        const kind = activityKind(item.kind);
        const system = item.kind === "sistema";
        return (
          <li key={item.id} className="group relative flex gap-3.5">
            <span
              className={`relative z-[1] mt-0.5 inline-flex h-7 w-7 flex-none items-center justify-center rounded-full text-xs ring-4 ring-crm-surface ${
                system ? "bg-crm-sunken text-crm-muted" : "bg-brand-indigo/12 text-crm-link"
              }`}
              aria-hidden="true"
            >
              {kind.icon}
            </span>
            <div className="min-w-0 flex-1">
              <p className={`whitespace-pre-line text-sm leading-relaxed ${system ? "text-crm-muted" : "text-crm-text"}`}>{item.body}</p>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-crm-muted">
                <span>{system ? "CRM" : kind.label}</span>
                <span aria-hidden="true">·</span>
                <time>{formatDateTime(item.created_at)}</time>
                {showLead && item.lead_id && (
                  <>
                    <span aria-hidden="true">·</span>
                    <Link href={`/crm/embudo/${item.lead_id}`} className="truncate hover:text-crm-link">
                      {item.lead_title}
                    </Link>
                  </>
                )}
                {!system && (
                  <form action={deleteActivityAction} className="ml-auto opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                    <input type="hidden" name="id" value={item.id} />
                    <button className="text-xs text-crm-muted hover:text-red-500">Borrar</button>
                  </form>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
