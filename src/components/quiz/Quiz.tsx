"use client";

import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { recommend, type QuizAnswers, type QuizQuestion, type QuizText } from "@/data/quiz";
import type { PricingPlan } from "@/data/pricing";
import { fmt, formatMonthly, formatPrice, localePath, type Locale } from "@/i18n/config";
import type { UiText } from "@/i18n/ui";
import { siteConfig } from "@/lib/site-config";
import { trackWhatsappClick, whatsappUrl } from "@/lib/whatsapp";
import { WhatsappIcon } from "@/components/site/WhatsappIcon";

type Draft = { sector: string; web: string; pains: string[]; team: string; timing: string };
type Status = "idle" | "submitting" | "success" | "error";

const EMPTY: Draft = { sector: "", web: "", pains: [], team: "", timing: "" };
const inputClass =
  "mt-2 w-full rounded-lg border border-black/15 bg-brand-surface px-4 py-3 text-sm outline-none transition-colors focus:border-brand-indigo";

type QuizProps = {
  lang: Locale;
  questions: QuizQuestion[];
  quizText: QuizText;
  plans: PricingPlan[];
  t: UiText["quiz"];
  common: UiText["common"];
  maintenance: string;
};

export function Quiz({ lang, questions, quizText, plans, t, common, maintenance }: QuizProps) {
  const QUIZ_QUESTIONS = questions;
  const href = (path: string) => localePath(lang, path);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Draft>(EMPTY);
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", comment: "", website: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const formId = useId();

  const total = QUIZ_QUESTIONS.length;
  const finished = step >= total;
  const question = QUIZ_QUESTIONS[Math.min(step, total - 1)];

  const goTo = (next: number) => {
    setStep(next);
    // En el móvil, que la pregunta nueva quede a la vista.
    requestAnimationFrame(() => {
      const top = topRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 0) topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const choose = (optionId: string) => {
    if (question.multiple) {
      setAnswers((prev) => ({
        ...prev,
        pains: prev.pains.includes(optionId) ? prev.pains.filter((item) => item !== optionId) : [...prev.pains, optionId],
      }));
      return;
    }
    setAnswers((prev) => ({ ...prev, [question.id]: optionId }));
    goTo(step + 1);
  };

  const restart = () => {
    setAnswers(EMPTY);
    setStatus("idle");
    setFormError(null);
    goTo(0);
  };

  const result = finished
    ? recommend(answers as QuizAnswers, {
        text: quizText,
        plans,
        format: { price: (value) => formatPrice(value, lang), monthly: (value) => formatMonthly(value, lang) },
      })
    : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (form.name.trim().length < 2) nextErrors.name = common.errorName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = common.errorEmail;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setStatus("submitting");
    setFormError(null);
    try {
      const response = await fetch("/api/quiz", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, answers, lang }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? t.error);
      }
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setFormError(error instanceof Error ? error.message : t.error);
    }
  }

  return (
    <div ref={topRef} className="scroll-mt-28">
      {!finished ? (
        <div className="rounded-3xl border border-black/10 bg-brand-surface p-6 shadow-sm sm:p-10">
          <div className="flex items-center justify-between gap-4 text-sm text-brand-muted">
            <span>{fmt(t.progress, { step: step + 1, total })}</span>
            {step > 0 && (
              <button type="button" onClick={() => goTo(step - 1)} className="font-medium text-brand-ink hover:text-brand-indigo-deep">
                {t.back}
              </button>
            )}
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-brand-mist" aria-hidden="true">
            <div className="h-full rounded-full bg-brand-accent transition-[width] duration-300" style={{ width: `${(step / total) * 100}%` }} />
          </div>

          <fieldset className="mt-8">
            <legend className="text-balance font-heading text-2xl font-medium leading-snug sm:text-3xl">{question.title}</legend>
            {question.help && <p className="mt-2 text-sm text-brand-muted">{question.help}</p>}

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {question.options.map((option) => {
                const selected = question.multiple
                  ? answers.pains.includes(option.id)
                  : answers[question.id as Exclude<keyof Draft, "pains">] === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => choose(option.id)}
                    aria-pressed={selected}
                    className={`flex min-h-14 items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-colors sm:text-base ${
                      selected
                        ? "border-brand-ink bg-brand-ink text-brand-paper"
                        : "border-black/15 bg-brand-paper hover:border-brand-indigo-deep"
                    }`}
                  >
                    {question.multiple && (
                      <span
                        className={`flex h-5 w-5 flex-none items-center justify-center rounded-md border text-xs ${
                          selected ? "border-brand-accent bg-brand-accent text-brand-ink" : "border-black/25"
                        }`}
                        aria-hidden="true"
                      >
                        {selected ? "✓" : ""}
                      </span>
                    )}
                    {option.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {question.multiple && (
            <div className="mt-8 flex justify-end">
              <button
                type="button"
                disabled={answers.pains.length === 0}
                onClick={() => goTo(step + 1)}
                className="rounded-full bg-brand-accent px-8 py-3 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-accent-dark disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t.next}
              </button>
            </div>
          )}
        </div>
      ) : (
        result && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] [&>*]:min-w-0">
            <section className="rounded-3xl bg-brand-ink p-7 text-brand-paper shadow-2xl shadow-brand-indigo/20 sm:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-accent">{t.recommend}</p>
              <h2 className="mt-3 text-balance font-heading text-3xl font-medium sm:text-4xl">{result.name}</h2>
              <p className="mt-4 text-sm text-brand-paper/70">{common.from}</p>
              <p className="font-heading text-5xl font-medium tracking-tight">{result.price}</p>
              <p className="mt-2 text-sm text-brand-paper/80">
                {result.monthly ? (
                  <>
                    + <span className="font-semibold text-brand-paper">{result.monthly}</span> {maintenance} · {common.noVat}
                  </>
                ) : (
                  t.noMonthly
                )}
              </p>
              <p className="mt-6 text-pretty leading-relaxed text-brand-paper/90">{result.summary}</p>
              <ul className="mt-6 flex flex-col gap-3 border-t border-white/15 pt-6 text-sm">
                {result.reasons.map((reason) => (
                  <li key={reason} className="flex gap-3 leading-relaxed">
                    <span className="mt-0.5 text-brand-accent" aria-hidden="true">✓</span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm">
                {result.sectorSlug && (
                  <Link href={href(`/sectores/${result.sectorSlug}`)} className="font-medium text-brand-paper underline decoration-brand-accent decoration-2 underline-offset-4">
                    {t.sectorExamples}
                  </Link>
                )}
                <Link href={href("/#precios")} className="font-medium text-brand-paper underline decoration-white/30 decoration-2 underline-offset-4">
                  {t.comparePacks}
                </Link>
                <button type="button" onClick={restart} className="font-medium text-brand-paper/70 hover:text-brand-paper">
                  {t.restart}
                </button>
              </div>
            </section>

            <section className="rounded-3xl border border-black/10 bg-brand-surface p-7 sm:p-10">
              {status === "success" ? (
                <div role="status" className="flex h-full flex-col justify-center">
                  <p className="text-4xl" aria-hidden="true">✓</p>
                  <h2 className="mt-4 font-heading text-2xl font-medium">{t.received}</h2>
                  <p className="mt-3 text-pretty leading-relaxed text-brand-muted">
                    {t.receivedText}
                  </p>
                </div>
              ) : (
                <>
                  <h2 className="font-heading text-2xl font-medium">{t.formTitle}</h2>
                  <p className="mt-2 text-pretty text-sm leading-relaxed text-brand-muted">
                    {t.formLead}
                  </p>
                  <form onSubmit={handleSubmit} noValidate className="relative mt-6 flex flex-col gap-4">
                    <div className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                      <label htmlFor={`${formId}-website`}>{common.honeypot}</label>
                      <input
                        id={`${formId}-website`}
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={form.website}
                        onChange={(event) => setForm({ ...form, website: event.target.value })}
                      />
                    </div>
                    <div>
                      <label htmlFor={`${formId}-name`} className="text-sm font-medium">{common.name}</label>
                      <input id={`${formId}-name`} name="name" autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={inputClass} aria-invalid={Boolean(errors.name)} />
                      {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                    </div>
                    <div>
                      <label htmlFor={`${formId}-email`} className="text-sm font-medium">{common.email}</label>
                      <input id={`${formId}-email`} name="email" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={inputClass} aria-invalid={Boolean(errors.email)} />
                      {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor={`${formId}-phone`} className="text-sm font-medium">
                          {common.phone} <span className="text-brand-muted">{common.optional}</span>
                        </label>
                        <input id={`${formId}-phone`} name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className={inputClass} />
                      </div>
                      <div>
                        <label htmlFor={`${formId}-company`} className="text-sm font-medium">
                          {common.company} <span className="text-brand-muted">{common.optional}</span>
                        </label>
                        <input id={`${formId}-company`} name="company" autoComplete="organization" value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} className={inputClass} />
                      </div>
                    </div>
                    <div>
                      <label htmlFor={`${formId}-comment`} className="text-sm font-medium">
                        {t.comment} <span className="text-brand-muted">{common.optional}</span>
                      </label>
                      <textarea id={`${formId}-comment`} name="comment" rows={3} value={form.comment} onChange={(event) => setForm({ ...form, comment: event.target.value })} className={inputClass} />
                    </div>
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
                      {status === "submitting" ? common.sending : t.submit}
                    </button>
                    <p className="text-xs leading-relaxed text-brand-muted">
                      {t.privacyNote}{" "}
                      <Link href={href("/privacidad")} className="underline underline-offset-2">{common.privacyPolicy}</Link>.
                    </p>
                  </form>
                </>
              )}

              <div className="mt-6 flex flex-col gap-3 border-t border-black/10 pt-6">
                <a
                  href={whatsappUrl(fmt(t.whatsappMessage, { name: result.name }))}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={trackWhatsappClick}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <WhatsappIcon className="h-5 w-5" />
                  {common.whatsappCta}
                </a>
                <a
                  href={siteConfig.booking.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center rounded-full border border-black/20 px-5 py-3 text-sm font-semibold text-brand-ink transition-colors hover:border-brand-indigo-deep"
                >
                  {common.bookCall}
                </a>
              </div>
            </section>
          </div>
        )
      )}
    </div>
  );
}
