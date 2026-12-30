"use client";

import { useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import { fmt, localePath, type Locale } from "@/i18n/config";
import type { UiText } from "@/i18n/ui";

type Slot = { time: string; at: string };
type Day = { date: string; slots: Slot[] };

type Props = {
  lang: Locale;
  t: UiText["booking"];
  common: UiText["common"];
  /** Desde dónde se reserva: la página o el panel del asistente. */
  via?: "web" | "chat";
  /** Versión estrecha para el panel flotante. */
  compact?: boolean;
  /** Datos que ya conocemos (p. ej. del asistente). */
  initial?: { name?: string; email?: string; phone?: string; company?: string; topic?: string };
};

const LOCALE_TAG: Record<Locale, string> = { es: "es-ES", ca: "ca-ES", en: "en-GB" };

const inputClass =
  "mt-1.5 w-full rounded-lg border border-black/15 bg-brand-surface px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-brand-indigo";

export function BookingPicker({ lang, t, common, via = "web", compact = false, initial }: Props) {
  const formId = useId();
  const [days, setDays] = useState<Day[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [date, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ when: string; email: string } | null>(null);
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    email: initial?.email ?? "",
    phone: initial?.phone ?? "",
    company: initial?.company ?? "",
    topic: initial?.topic ?? "",
    website: "",
  });

  async function load() {
    setLoadFailed(false);
    try {
      const response = await fetch("/api/reservas", { cache: "no-store" });
      if (!response.ok) throw new Error(String(response.status));
      const data = (await response.json()) as { days: Day[] };
      setDays(data.days);
      setDate((current) => (current && data.days.some((day) => day.date === current) ? current : (data.days[0]?.date ?? null)));
    } catch {
      setLoadFailed(true);
    }
  }

  useEffect(() => {
    // Carga de los huecos al abrir: es una llamada externa, no un estado derivado.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  const tag = LOCALE_TAG[lang];
  const dayLabel = (value: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(tag, { ...options, timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));
  const userZone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return "Europe/Madrid";
    }
  }, []);
  const abroad = userZone !== "Europe/Madrid" && !userZone.startsWith("Europe/Andorra");
  const localTime = (at: string) =>
    new Intl.DateTimeFormat(tag, { weekday: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(at));

  const selectedDay = days?.find((day) => day.date === date) ?? null;
  const when = slot && date ? fmt(t.selected, { day: dayLabel(date, { weekday: "long", day: "numeric", month: "long" }), time: slot.time }) : "";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!slot || !date) return;
    setSending(true);
    setError(null);
    try {
      const response = await fetch("/api/reservas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, date, start: slot.time, lang, via }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string; reason?: string };
      if (!response.ok || !data.ok) {
        setError(data.error ?? t.errorGeneric);
        if (data.reason === "taken") {
          setSlot(null);
          void load();
        }
        return;
      }
      setDone({ when, email: form.email });
    } catch {
      setError(t.errorGeneric);
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl bg-brand-surface p-6 text-center ring-1 ring-black/5" role="status">
        <p className="text-3xl" aria-hidden="true">
          ✓
        </p>
        <p className="mt-2 font-heading text-xl font-medium text-brand-ink">{t.successTitle}</p>
        <p className="mt-2 text-pretty text-sm leading-relaxed text-brand-muted">{fmt(t.successBody, done)}</p>
      </div>
    );
  }

  if (loadFailed) {
    return (
      <p className="rounded-xl bg-brand-surface p-4 text-sm text-brand-muted ring-1 ring-black/5">
        {t.loadError}{" "}
        <button type="button" onClick={() => void load()} className="font-semibold text-brand-indigo-deep underline">
          ↻
        </button>
      </p>
    );
  }

  if (!days) {
    return <p className="p-4 text-sm text-brand-muted">{t.loading}</p>;
  }

  if (days.length === 0) {
    return <p className="rounded-xl bg-brand-surface p-4 text-sm text-brand-muted ring-1 ring-black/5">{t.noSlots}</p>;
  }

  if (slot && date) {
    return (
      <form onSubmit={submit} className="space-y-3">
        <div className="flex items-center justify-between gap-3 rounded-xl bg-brand-ink px-4 py-3 text-brand-paper">
          <div>
            <p className="text-sm font-semibold first-letter:uppercase">{when}</p>
            <p className="text-xs text-brand-paper/70">
              {t.timezone}
              {abroad ? ` ${fmt(t.yourTime, { time: localTime(slot.at) })}` : ""}
            </p>
          </div>
          <button type="button" onClick={() => setSlot(null)} className="flex-none rounded-full px-3 py-1 text-xs font-semibold text-brand-paper/80 ring-1 ring-white/25 hover:bg-white/10">
            {t.change}
          </button>
        </div>
        <div className={compact ? "space-y-3" : "grid gap-3 sm:grid-cols-2"}>
          <label className="block text-sm font-medium text-brand-ink" htmlFor={`${formId}-name`}>
            {common.name}
            <input id={`${formId}-name`} required minLength={2} maxLength={100} autoComplete="name" className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="block text-sm font-medium text-brand-ink" htmlFor={`${formId}-phone`}>
            {common.phone} <span className="font-normal text-brand-muted">· {t.phoneHint}</span>
            <input id={`${formId}-phone`} required type="tel" maxLength={30} autoComplete="tel" className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </label>
          <label className="block text-sm font-medium text-brand-ink" htmlFor={`${formId}-email`}>
            {common.email}
            <input id={`${formId}-email`} required type="email" maxLength={200} autoComplete="email" className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          <label className="block text-sm font-medium text-brand-ink" htmlFor={`${formId}-company`}>
            {common.company} <span className="font-normal text-brand-muted">{common.optional}</span>
            <input id={`${formId}-company`} maxLength={150} autoComplete="organization" className={inputClass} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          </label>
        </div>
        <label className="block text-sm font-medium text-brand-ink" htmlFor={`${formId}-topic`}>
          {t.topic} <span className="font-normal text-brand-muted">{common.optional}</span>
          <textarea id={`${formId}-topic`} rows={compact ? 2 : 3} maxLength={1000} placeholder={t.topicPlaceholder} className={inputClass} value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
        </label>
        <div className="hidden" aria-hidden="true">
          <label>
            {common.honeypot}
            <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          </label>
        </div>
        {error && (
          <p className="text-sm font-medium text-red-700" role="alert">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={sending}
          className="inline-flex w-full items-center justify-center rounded-full bg-brand-accent px-6 py-3 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {sending ? common.sending : t.submit}
        </button>
        <p className="text-xs leading-relaxed text-brand-muted">
          {t.privacy}{" "}
          <Link href={localePath(lang, "/privacidad")} className="underline">
            {common.privacyPolicy.toLowerCase()}
          </Link>
          .
        </p>
      </form>
    );
  }

  return (
    <div>
      {error && (
        <p className="mb-3 text-sm font-medium text-red-700" role="alert">
          {error}
        </p>
      )}
      <p className="text-sm font-semibold text-brand-ink">{t.chooseDay}</p>
      <div className="-mx-1 mt-2 flex gap-2 overflow-x-auto px-1 pb-2" role="listbox" aria-label={t.chooseDay}>
        {days.map((day) => {
          const active = day.date === date;
          return (
            <button
              key={day.date}
              type="button"
              role="option"
              aria-selected={active}
              onClick={() => setDate(day.date)}
              className={`flex w-16 flex-none flex-col items-center rounded-xl px-2 py-2 text-center ring-1 transition-colors ${
                active ? "bg-brand-ink text-brand-paper ring-brand-ink" : "bg-brand-surface text-brand-ink ring-black/10 hover:ring-brand-indigo"
              }`}
            >
              <span className="text-[11px] uppercase tracking-wide opacity-75">{dayLabel(day.date, { weekday: "short" })}</span>
              <span className="text-lg font-semibold leading-tight">{dayLabel(day.date, { day: "numeric" })}</span>
              <span className="text-[11px] opacity-75">{dayLabel(day.date, { month: "short" })}</span>
            </button>
          );
        })}
      </div>
      {selectedDay && (
        <>
          <p className="mt-3 text-sm font-semibold text-brand-ink">{t.chooseTime}</p>
          <div className={`mt-2 grid gap-2 ${compact ? "grid-cols-3" : "grid-cols-3 sm:grid-cols-5"}`}>
            {selectedDay.slots.map((item) => (
              <button
                key={item.time}
                type="button"
                onClick={() => {
                  setError(null);
                  setSlot(item);
                }}
                className="rounded-lg bg-brand-surface px-2 py-2 text-sm font-semibold text-brand-ink ring-1 ring-black/10 transition-colors hover:bg-brand-accent hover:ring-brand-accent"
              >
                {item.time}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-brand-muted">{t.timezone}</p>
        </>
      )}
    </div>
  );
}
