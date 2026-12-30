"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { MAIN_GUIDE } from "@/data/guides";

type Status = "idle" | "submitting" | "success" | "error";
const inputClass =
  "mt-2 w-full rounded-lg border border-black/15 bg-brand-surface px-4 py-3 text-sm outline-none transition-colors focus:border-brand-indigo";

export function GuideForm({ compact = false }: { compact?: boolean }) {
  const [form, setForm] = useState({ name: "", email: "", company: "", marketing: false, website: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState("");
  const formId = useId();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (form.name.trim().length < 2) nextErrors.name = "Escribe tu nombre.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = "Introduce un email válido.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setStatus("submitting");
    setFormError(null);
    try {
      const response = await fetch("/api/guia", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, guide: MAIN_GUIDE.slug }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "No hemos podido enviarte la guía.");
      }
      setSentTo(form.email.trim());
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setFormError(error instanceof Error ? error.message : "No hemos podido enviarte la guía.");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="rounded-2xl bg-brand-mist p-6">
        <p className="font-heading text-xl font-medium">¡Revisa tu correo!</p>
        <p className="mt-2 text-pretty text-sm leading-relaxed text-brand-muted">
          Te hemos enviado la guía a <span className="font-semibold text-brand-ink">{sentTo}</span>. Si en unos minutos no la ves, mira en
          «Promociones» o en spam.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="relative flex flex-col gap-4">
      <div className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor={`${formId}-website`}>Deja este campo vacío</label>
        <input id={`${formId}-website`} type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} />
      </div>
      <div className={compact ? "grid gap-4 sm:grid-cols-2" : "flex flex-col gap-4"}>
        <div>
          <label htmlFor={`${formId}-name`} className="text-sm font-medium">Nombre</label>
          <input id={`${formId}-name`} name="name" autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={inputClass} aria-invalid={Boolean(errors.name)} />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor={`${formId}-email`} className="text-sm font-medium">Email</label>
          <input id={`${formId}-email`} name="email" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={inputClass} aria-invalid={Boolean(errors.email)} />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
        </div>
      </div>
      {!compact && (
        <div>
          <label htmlFor={`${formId}-company`} className="text-sm font-medium">
            Empresa <span className="text-brand-muted">(opcional)</span>
          </label>
          <input id={`${formId}-company`} name="company" autoComplete="organization" value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} className={inputClass} />
        </div>
      )}
      <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-brand-muted">
        <input
          type="checkbox"
          checked={form.marketing}
          onChange={(event) => setForm({ ...form, marketing: event.target.checked })}
          className="mt-1 h-4 w-4 flex-none accent-brand-accent"
        />
        <span>Quiero recibir consejos y novedades de Yidox Studio por email (puedes darte de baja cuando quieras).</span>
      </label>
      {formError && (
        <p role="alert" className="text-sm text-red-600">
          {formError}
        </p>
      )}
      <button
        type="submit"
        disabled={status === "submitting"}
        className="rounded-full bg-brand-accent px-8 py-3.5 text-sm font-semibold text-brand-ink shadow-lg shadow-brand-coral/25 transition-colors hover:bg-brand-accent-dark disabled:opacity-60"
      >
        {status === "submitting" ? "Enviando…" : "Enviarme la guía gratis"}
      </button>
      <p className="text-xs leading-relaxed text-brand-muted">
        Te la enviamos por email. Usamos tus datos para enviarte la guía y, solo si marcas la casilla, consejos y novedades.{" "}
        <Link href="/privacidad" className="underline underline-offset-2">Política de privacidad</Link>.
      </p>
    </form>
  );
}
