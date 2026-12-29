"use client";

import { useTransition } from "react";
import { contactProspectAction } from "@/app/crm/actions";

/**
 * Botones WhatsApp / Email: abren el mensaje de plantilla ya personalizado en otra pestaña
 * y, a la vez, apuntan el contacto y programan el seguimiento en el CRM.
 */
export function ProspectContact({
  prospectId,
  whatsapp,
  email,
  compact = false,
}: {
  prospectId: number;
  whatsapp: string | null;
  email: string | null;
  compact?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const log = (channel: "whatsapp" | "email") => startTransition(() => contactProspectAction(prospectId, channel));
  const base = compact
    ? "inline-flex h-8 items-center rounded-full px-3 text-xs font-semibold ring-1 ring-inset transition-colors"
    : "inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold ring-1 ring-inset transition-colors";

  if (!whatsapp && !email) return <span className="text-xs text-crm-muted">{compact ? "Sin móvil ni email" : "Sin móvil ni email: añádelos en Datos."}</span>;

  return (
    <span className={`flex flex-wrap items-center gap-2 ${pending ? "opacity-60" : ""}`}>
      {whatsapp && (
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => log("whatsapp")}
          className={`${base} bg-emerald-500/10 text-crm-positive ring-emerald-500/30 hover:bg-emerald-500/20`}
        >
          WhatsApp
        </a>
      )}
      {email && (
        <a href={email} onClick={() => log("email")} className={`${base} bg-indigo-500/10 text-crm-link ring-indigo-500/30 hover:bg-indigo-500/20`}>
          Email
        </a>
      )}
    </span>
  );
}
