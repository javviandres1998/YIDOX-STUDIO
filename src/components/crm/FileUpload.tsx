"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

/** Botón para subir un PDF o una imagen al CRM (se guarda en Cloudflare R2). */
export function FileUpload({
  paymentId,
  clientId,
  projectId,
  kind,
  label = "Subir archivo",
  compact = false,
}: {
  paymentId?: number;
  clientId?: number;
  projectId?: number;
  kind?: "factura" | "contrato" | "documento";
  label?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [, startTransition] = useTransition();

  const upload = async (file: File) => {
    setError(null);
    setBusy(true);
    const form = new FormData();
    form.set("file", file);
    if (paymentId) form.set("paymentId", String(paymentId));
    if (clientId) form.set("clientId", String(clientId));
    if (projectId) form.set("projectId", String(projectId));
    if (kind) form.set("kind", kind);
    try {
      const response = await fetch("/crm/archivos", { method: "POST", body: form });
      const result = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) setError(result.error ?? "No se ha podido subir.");
      else startTransition(() => router.refresh());
    } catch {
      setError("No se ha podido subir. Revisa la conexión.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <span className="inline-flex flex-col gap-1">
      <input
        ref={input}
        type="file"
        accept="application/pdf,image/png,image/jpeg,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
        }}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        className={compact ? "text-xs font-medium text-crm-link hover:underline disabled:opacity-60" : "crm-btn"}
      >
        {busy ? "Subiendo…" : label}
      </button>
      {error && <span className="text-xs text-crm-hot">{error}</span>}
    </span>
  );
}
