"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { Eyebrow } from "@/components/Eyebrow";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { siteConfig } from "@/lib/site-config";
import { INTEREST_VALUES, SELECT_PLAN_EVENT, type Interest, type PricingPlan } from "@/data/pricing";
import { contactFormDefaultValues, contactFormSchema, type ContactFormValues } from "@/lib/validation";
import { fmt, formatPrice, type Locale } from "@/i18n/config";
import type { UiText } from "@/i18n/ui";

type ContactProps = {
  lang: Locale;
  t: UiText["contact"];
  common: UiText["common"];
  plans: PricingPlan[];
};

type Status = "idle" | "submitting" | "success" | "error";

export function Contact({ lang, t, common, plans }: ContactProps) {
  const interestOptions = [
    { value: "", label: t.interestUnknown },
    ...plans.map((plan) => ({ value: plan.id, label: fmt(t.interestPlan, { name: plan.name, price: formatPrice(plan.priceFrom, lang) }) })),
    { value: "automatizacion", label: t.interestAutomation },
  ];
  const [values, setValues] = useState<ContactFormValues>(contactFormDefaultValues);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof ContactFormValues, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState<string | null>(null);
  const formId = useId();

  // Los botones de "Precios" lanzan un evento con el pack elegido.
  useEffect(() => {
    const isInterest = (value: unknown): value is Interest =>
      typeof value === "string" && (INTEREST_VALUES as readonly string[]).includes(value);

    const onSelect = (event: Event) => {
      const plan = (event as CustomEvent<string>).detail;
      if (isInterest(plan)) setValues((prev) => ({ ...prev, interest: plan }));
    };
    window.addEventListener(SELECT_PLAN_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_PLAN_EVENT, onSelect);
  }, []);

  function updateField<K extends keyof ContactFormValues>(field: K, value: ContactFormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const result = contactFormSchema.safeParse(values);
    if (!result.success) {
      const errors: Partial<Record<keyof ContactFormValues, string>> = {};
      // Mensajes en el idioma de la página (los del esquema están en español).
      const messageFor = (key: keyof ContactFormValues, code: string) => {
        if (code === "too_big") return t.errorTooLong;
        if (key === "name") return t.errorName;
        if (key === "email") return common.errorEmail;
        if (key === "message") return t.errorMessage;
        return t.errorTooLong;
      };
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof ContactFormValues;
        if (!errors[key]) errors[key] = messageFor(key, issue.code);
      }
      setFieldErrors(errors);
      return;
    }

    setStatus("submitting");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...result.data, lang }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        setFormError(data?.error ?? t.error);
        setStatus("error");
        return;
      }

      setStatus("success");
      setValues(contactFormDefaultValues);
    } catch {
      setFormError(t.networkError);
      setStatus("error");
    }
  }

  return (
    <section id="contacto" className="bg-brand-paper px-6 py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-16 lg:grid-cols-2">
        <RevealOnScroll>
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h2 className="mt-4 text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
            {t.title}
          </h2>
          <p className="mt-6 max-w-md text-pretty text-base leading-relaxed text-brand-muted">
            {t.lead}
          </p>

          <dl className="mt-10 flex flex-col gap-4 text-sm">
            <div className="flex items-center gap-3">
              <dt className="w-24 flex-none font-medium text-brand-ink">{common.email}</dt>
              <dd>
                <a href={`mailto:${siteConfig.contact.email}`} className="text-brand-muted hover:text-brand-indigo-deep">
                  {siteConfig.contact.email}
                </a>
              </dd>
            </div>
            <div className="flex items-center gap-3">
              <dt className="w-24 flex-none font-medium text-brand-ink">{common.phone}</dt>
              <dd>
                {siteConfig.contact.phone ? (
                  <a
                    href={`tel:${siteConfig.contact.phoneHref}`}
                    className="text-brand-muted hover:text-brand-indigo-deep"
                  >
                    {siteConfig.contact.phone}
                  </a>
                ) : (
                  <span className="text-brand-muted">{t.phoneSoon}</span>
                )}
              </dd>
            </div>
            <div className="flex items-center gap-3">
              <dt className="w-24 flex-none font-medium text-brand-ink">{t.location}</dt>
              <dd className="text-brand-muted">{t.locationValue}</dd>
            </div>
            <div className="flex items-center gap-3">
              <dt className="w-24 flex-none font-medium text-brand-ink">{t.linkedin}</dt>
              <dd>
                <a
                  href={siteConfig.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-muted hover:text-brand-indigo-deep"
                >
                  {t.seeProfile}
                </a>
              </dd>
            </div>
          </dl>

          <a
            href={siteConfig.booking.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center justify-center rounded-full border border-black/20 px-6 py-3 text-sm font-semibold text-brand-ink transition-colors duration-200 hover:border-brand-indigo-deep hover:text-brand-indigo-deep"
          >
            {common.bookCall}
          </a>
        </RevealOnScroll>

        <RevealOnScroll delay={0.1}>
          <form
            onSubmit={handleSubmit}
            noValidate
            className="relative flex flex-col gap-5"
            aria-describedby={`${formId}-status`}
          >
            {/* Campo honeypot: invisible para personas, tentador para bots. */}
            <div className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor={`${formId}-website`}>{common.honeypot}</label>
              <input
                id={`${formId}-website`}
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={values.website}
                onChange={(event) => updateField("website", event.target.value)}
              />
            </div>

            <div>
              <label htmlFor={`${formId}-name`} className="text-sm font-medium text-brand-ink">
                {common.name}
              </label>
              <input
                id={`${formId}-name`}
                name="name"
                type="text"
                required
                autoComplete="name"
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                className="mt-2 w-full rounded-lg border border-black/15 bg-brand-surface px-4 py-3 text-sm outline-none transition-colors focus:border-brand-indigo"
                aria-invalid={Boolean(fieldErrors.name)}
              />
              {fieldErrors.name && <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>}
            </div>

            <div>
              <label htmlFor={`${formId}-email`} className="text-sm font-medium text-brand-ink">
                {common.email}
              </label>
              <input
                id={`${formId}-email`}
                name="email"
                type="email"
                required
                autoComplete="email"
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                className="mt-2 w-full rounded-lg border border-black/15 bg-brand-surface px-4 py-3 text-sm outline-none transition-colors focus:border-brand-indigo"
                aria-invalid={Boolean(fieldErrors.email)}
              />
              {fieldErrors.email && <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>}
            </div>

            <div>
              <label htmlFor={`${formId}-company`} className="text-sm font-medium text-brand-ink">
                {common.company} <span className="text-brand-muted">{common.optional}</span>
              </label>
              <input
                id={`${formId}-company`}
                name="company"
                type="text"
                autoComplete="organization"
                value={values.company}
                onChange={(event) => updateField("company", event.target.value)}
                className="mt-2 w-full rounded-lg border border-black/15 bg-brand-surface px-4 py-3 text-sm outline-none transition-colors focus:border-brand-indigo"
              />
            </div>

            <div>
              <label htmlFor={`${formId}-interest`} className="text-sm font-medium text-brand-ink">
                {t.interest}
              </label>
              <div className="relative mt-2">
                <select
                  id={`${formId}-interest`}
                  name="interest"
                  value={values.interest ?? ""}
                  onChange={(event) => updateField("interest", event.target.value as Interest)}
                  className="w-full appearance-none rounded-lg border border-black/15 bg-brand-surface px-4 py-3 pr-10 text-sm outline-none transition-colors focus:border-brand-indigo"
                >
                  {interestOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <svg
                  viewBox="0 0 20 20"
                  className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M5 8l5 5 5-5" />
                </svg>
              </div>
            </div>

            <div>
              <label htmlFor={`${formId}-message`} className="text-sm font-medium text-brand-ink">
                {t.message}
              </label>
              <textarea
                id={`${formId}-message`}
                name="message"
                required
                rows={5}
                value={values.message}
                onChange={(event) => updateField("message", event.target.value)}
                className="mt-2 w-full rounded-lg border border-black/15 bg-brand-surface px-4 py-3 text-sm outline-none transition-colors focus:border-brand-indigo"
                aria-invalid={Boolean(fieldErrors.message)}
              />
              {fieldErrors.message && <p className="mt-1 text-xs text-red-600">{fieldErrors.message}</p>}
            </div>

            <button
              type="submit"
              disabled={status === "submitting"}
              className="mt-2 inline-flex items-center justify-center rounded-full bg-brand-accent px-8 py-3 text-sm font-semibold text-brand-ink transition-colors duration-200 hover:bg-brand-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === "submitting" ? t.submitting : t.submit}
            </button>

            <div id={`${formId}-status`} aria-live="polite">
              {status === "success" && (
                <p className="text-sm text-brand-teal-deep">
                  {t.success}
                </p>
              )}
              {status === "error" && formError && <p className="text-sm text-red-600">{formError}</p>}
            </div>
          </form>
        </RevealOnScroll>
      </div>
    </section>
  );
}
