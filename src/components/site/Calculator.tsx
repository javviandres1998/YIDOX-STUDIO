"use client";

import Link from "next/link";
import { useId, useMemo, useState, type FormEvent } from "react";
import { CALC_LIMITS, calculate, defaultCalcInput, type CalcArea, type CalcInput } from "@/lib/calculator";
import { describeRecommendation, formatHours, formatMoney, formatYearMoney } from "@/lib/calculator-text";
import { fmt, formatPrice, localePath, type Locale } from "@/i18n/config";
import type { UiText } from "@/i18n/ui";

type Props = {
  lang: Locale;
  t: UiText["calculator"];
  common: UiText["common"];
  plans: { id: string; name: string }[];
  automationName: string;
};

type Field = { key: keyof CalcInput; label: string; help?: string; unit?: (value: number) => string };

const AREA_COLOR: Record<CalcArea, string> = { messages: "bg-brand-coral", tasks: "bg-brand-teal", repetitive: "bg-brand-indigo" };
const inputClass =
  "mt-2 w-full rounded-lg border border-black/15 bg-brand-surface px-4 py-3 text-sm outline-none transition-colors focus:border-brand-indigo";

function Slider({ field, value, onChange }: { field: Field; value: number; onChange: (value: number) => void }) {
  const id = useId();
  const limits = CALC_LIMITS[field.key];
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm font-medium leading-snug">
          {field.label}
        </label>
        <output htmlFor={id} className="flex-none font-heading text-lg font-medium tabular-nums">
          {field.unit ? field.unit(value) : value}
        </output>
      </div>
      {field.help && <p className="mt-1 text-xs leading-relaxed text-brand-muted">{field.help}</p>}
      <input
        id={id}
        type="range"
        min={limits.min}
        max={limits.max}
        step={limits.step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-3 h-2 w-full cursor-pointer accent-brand-accent"
      />
    </div>
  );
}

export function Calculator({ lang, t, common, plans, automationName }: Props) {
  const [input, setInput] = useState<CalcInput>(defaultCalcInput);
  const result = useMemo(() => calculate(input), [input]);
  const rec = describeRecommendation(result, t, plans, automationName, lang);
  const set = (key: keyof CalcInput) => (value: number) => setInput((current) => ({ ...current, [key]: value }));
  const min = (value: number) => `${value} min`;

  const work: Field[] = [
    { key: "messagesPerDay", label: t.messagesPerDay, help: t.messagesHelp },
    { key: "minutesPerMessage", label: t.minutesPerMessage, unit: min },
    { key: "tasksPerWeek", label: t.tasksPerWeek, help: t.tasksHelp },
    { key: "minutesPerTask", label: t.minutesPerTask, unit: min },
    { key: "repetitiveHours", label: t.repetitiveHours, help: t.repetitiveHelp, unit: (value) => `${formatHours(value, lang)} ${t.hoursUnit}` },
  ];
  const money: Field[] = [
    { key: "hourlyCost", label: t.hourlyCost, help: t.hourlyHelp, unit: (value) => formatPrice(value, lang) },
    { key: "daysPerWeek", label: t.daysPerWeek },
    { key: "automatable", label: t.automatable, help: t.automatableHelp, unit: (value) => `${value}%` },
  ];
  const areas: { key: CalcArea; label: string }[] = [
    { key: "messages", label: t.areaMessages },
    { key: "tasks", label: t.areaTasks },
    { key: "repetitive", label: t.areaRepetitive },
  ];

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
      <div className="flex flex-col gap-8">
        <fieldset className="rounded-2xl border border-black/10 bg-brand-surface p-6 sm:p-8">
          <legend className="sr-only">{t.stepWork}</legend>
          <h2 aria-hidden="true" className="font-heading text-xl font-medium">{t.stepWork}</h2>
          <div className="mt-6 flex flex-col gap-7">
            {work.map((field) => (
              <Slider key={field.key} field={field} value={input[field.key]} onChange={set(field.key)} />
            ))}
          </div>
        </fieldset>
        <fieldset className="rounded-2xl border border-black/10 bg-brand-surface p-6 sm:p-8">
          <legend className="sr-only">{t.stepMoney}</legend>
          <h2 aria-hidden="true" className="font-heading text-xl font-medium">{t.stepMoney}</h2>
          <div className="mt-6 flex flex-col gap-7">
            {money.map((field) => (
              <Slider key={field.key} field={field} value={input[field.key]} onChange={set(field.key)} />
            ))}
          </div>
        </fieldset>
        {/* En el móvil el resultado queda abajo: este resumen se queda fijo mientras mueves los valores. */}
        <div aria-hidden="true" className="sticky bottom-4 z-10 mr-20 rounded-2xl bg-brand-ink px-5 py-3 text-brand-paper shadow-xl lg:hidden">
          <p className="text-[0.65rem] font-medium uppercase tracking-[0.2em] text-brand-accent">{t.resultEyebrow}</p>
          <p className="font-heading text-lg font-medium leading-tight">
            {fmt(t.lostMonth, { hours: formatHours(result.monthlyHours, lang) })}
            <span className="text-sm font-normal text-brand-paper/75"> · ≈ {formatMoney(result.monthlyCost, lang)}</span>
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:sticky lg:top-28">
        <section aria-live="polite" className="rounded-2xl bg-brand-ink p-6 text-brand-paper sm:p-8">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-accent">{t.resultEyebrow}</p>
          <p className="mt-3 text-sm text-brand-paper/70">{t.lostTitle}</p>
          <p className="mt-1 font-heading text-4xl font-medium tracking-tight">
            {fmt(t.lostMonth, { hours: formatHours(result.monthlyHours, lang) })}
          </p>
          <p className="mt-2 text-sm text-brand-paper/80">
            {fmt(t.lostMoney, { money: formatMoney(result.monthlyCost, lang), yearMoney: formatYearMoney(result.monthlyCost, lang) })}
          </p>

          <p className="mt-6 text-xs font-medium uppercase tracking-[0.2em] text-brand-paper/60">{t.breakdown}</p>
          <ul className="mt-3 flex flex-col gap-2.5">
            {areas.map((area) => {
              const value = result.hours[area.key];
              const width = result.monthlyHours > 0 ? Math.max(2, (value / result.monthlyHours) * 100) : 0;
              return (
                <li key={area.key}>
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-brand-paper/85">{area.label}</span>
                    <span className="tabular-nums text-brand-paper">
                      {formatHours(value, lang)} {t.hoursUnit}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className={`h-full rounded-full ${AREA_COLOR[area.key]}`} style={{ width: `${width}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 rounded-xl bg-white/10 p-4">
            <p className="font-heading font-medium">{fmt(t.recoverTitle, { percent: input.automatable })}</p>
            <p className="mt-1 text-sm leading-relaxed text-brand-paper/80">
              {fmt(t.recoverText, { hours: formatHours(result.recoverableHours, lang), money: formatMoney(result.recoverableCost, lang) })}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-black/10 bg-brand-surface p-6 sm:p-8">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-muted">{t.recommendTitle}</p>
          <p className="mt-2 font-heading text-2xl font-medium">{rec.title}</p>
          <p className="mt-2 text-sm leading-relaxed text-brand-muted">{rec.text}</p>
          <p className="mt-4 text-sm font-semibold">{rec.price}</p>
          <p className="mt-1 text-sm leading-relaxed text-brand-muted">{rec.payback}</p>
          <Link
            href={localePath(lang, rec.path)}
            className="mt-4 inline-block text-sm font-semibold underline decoration-brand-coral decoration-2 underline-offset-4 hover:text-brand-indigo-deep"
          >
            {t.seePlan}
          </Link>
          <p className="mt-6 text-xs leading-relaxed text-brand-muted">{t.disclaimer}</p>
        </section>

        <ReportForm lang={lang} t={t} common={common} input={input} />

        <section className="rounded-2xl bg-brand-mist p-6 sm:p-8">
          <p className="font-heading text-lg font-medium">{t.talk}</p>
          <p className="mt-1 text-sm leading-relaxed text-brand-muted">{t.talkText}</p>
          <Link
            href={localePath(lang, "/reservar")}
            className="mt-4 inline-flex rounded-full bg-brand-ink px-6 py-3 text-sm font-semibold text-brand-paper transition-colors hover:bg-brand-indigo-deep"
          >
            {common.bookCall}
          </Link>
        </section>
      </div>
    </div>
  );
}

function ReportForm({ lang, t, common, input }: { lang: Locale; t: UiText["calculator"]; common: UiText["common"]; input: CalcInput }) {
  const [form, setForm] = useState({ name: "", email: "", company: "", marketing: false, website: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");
  const id = useId();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = common.errorName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = common.errorEmail;
    setErrors(next);
    if (Object.keys(next).length) return;
    setStatus("sending");
    try {
      const response = await fetch("/api/calculadora", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, lang, input }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? t.error);
      }
      setMessage(fmt(t.sent, { email: form.email.trim() }));
      setStatus("sent");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.error);
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <section role="status" className="rounded-2xl border border-black/10 bg-brand-surface p-6 sm:p-8">
        <p className="font-heading text-lg font-medium">{message}</p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-black/10 bg-brand-surface p-6 sm:p-8">
      <p className="font-heading text-lg font-medium">{t.emailTitle}</p>
      <p className="mt-1 text-sm leading-relaxed text-brand-muted">{t.emailText}</p>
      <form onSubmit={submit} noValidate className="relative mt-5 flex flex-col gap-4">
        <div className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor={`${id}-website`}>{common.honeypot}</label>
          <input id={`${id}-website`} tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} />
        </div>
        <div>
          <label htmlFor={`${id}-name`} className="text-sm font-medium">{common.name}</label>
          <input id={`${id}-name`} autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={inputClass} aria-invalid={Boolean(errors.name)} />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="text-sm font-medium">{common.email}</label>
          <input id={`${id}-email`} type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={inputClass} aria-invalid={Boolean(errors.email)} />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor={`${id}-company`} className="text-sm font-medium">
            {common.company} <span className="text-brand-muted">{common.optional}</span>
          </label>
          <input id={`${id}-company`} autoComplete="organization" value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} className={inputClass} />
        </div>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-brand-muted">
          <input type="checkbox" checked={form.marketing} onChange={(event) => setForm({ ...form, marketing: event.target.checked })} className="mt-1 h-4 w-4 flex-none accent-brand-accent" />
          <span>{t.consent}</span>
        </label>
        {status === "error" && <p role="alert" className="text-sm text-red-600">{message}</p>}
        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded-full bg-brand-accent px-8 py-3.5 text-sm font-semibold text-brand-ink shadow-lg shadow-brand-coral/25 transition-colors hover:bg-brand-accent-dark disabled:opacity-60"
        >
          {status === "sending" ? common.sending : t.submit}
        </button>
        <p className="text-xs leading-relaxed text-brand-muted">
          {t.privacyNote}{" "}
          <Link href={localePath(lang, "/privacidad")} className="underline underline-offset-2">{common.privacyPolicy}</Link>.
        </p>
      </form>
    </section>
  );
}
