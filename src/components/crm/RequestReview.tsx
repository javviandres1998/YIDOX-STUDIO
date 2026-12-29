"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { requestReviewAction, type ReviewRequestResult } from "@/app/crm/actions";

/** Pide la opinión al cliente: por WhatsApp, por email o copiando el enlace personal. */
export function RequestReview({
  clientId,
  projectId,
  hasEmail,
  hasPhone,
  last,
}: {
  clientId: number;
  projectId?: number;
  hasEmail: boolean;
  hasPhone: boolean;
  last: { sent_via: string | null; created_at: string; opened_at: string | null; answered_at: string | null } | null;
}) {
  const [result, setResult] = useState<ReviewRequestResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  const run = (via: "enlace" | "whatsapp" | "email") => {
    // WhatsApp se abre en una ventana preparada antes de esperar al servidor (si no, el navegador la bloquea).
    const popup = via === "whatsapp" ? window.open("about:blank", "_blank") : null;
    startTransition(async () => {
      setCopied(false);
      const response = await requestReviewAction({ clientId, projectId, via });
      setResult(response);
      if (response.ok && via === "whatsapp" && response.whatsapp) {
        if (popup) popup.location.href = response.whatsapp;
        else window.open(response.whatsapp, "_blank");
      } else popup?.close();
      if (response.ok && via === "enlace") {
        await navigator.clipboard.writeText(response.url).then(() => setCopied(true), () => undefined);
      }
    });
  };

  const status = last?.answered_at
    ? { text: "Ya ha dejado su opinión", tone: "text-crm-positive" }
    : last?.opened_at
      ? { text: "Abrió el enlace, pero aún no ha respondido", tone: "text-crm-warn" }
      : last
        ? { text: "Opinión pedida, sin abrir todavía", tone: "text-crm-muted" }
        : null;

  return (
    <div className="flex flex-col gap-3">
      {status && <p className={`text-sm ${status.tone}`}>{status.text}</p>}
      {!last?.answered_at && (
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={pending || !hasPhone} onClick={() => run("whatsapp")} className="crm-btn-primary" title={hasPhone ? "" : "Falta el teléfono"}>
            WhatsApp
          </button>
          <button type="button" disabled={pending || !hasEmail} onClick={() => run("email")} className="crm-btn" title={hasEmail ? "" : "Falta el email"}>
            Email
          </button>
          <button type="button" disabled={pending} onClick={() => run("enlace")} className="crm-btn">
            Copiar enlace
          </button>
        </div>
      )}
      {result && !result.ok && <p className="text-sm text-crm-hot">{result.error}</p>}
      {result?.ok && (
        <p className="text-sm text-crm-muted">
          {result.emailed ? "Email enviado. " : copied ? "Enlace copiado: pégalo donde quieras. " : ""}
          {!result.googleReviewUrl && (
            <>
              Falta tu enlace de Google: añádelo en{" "}
              <Link href="/crm/opiniones" className="text-crm-link hover:underline">
                Opiniones
              </Link>{" "}
              para que, al terminar, el cliente pueda dejar también la reseña allí.
            </>
          )}
        </p>
      )}
    </div>
  );
}
