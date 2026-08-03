"use client";

import { useId, useState, type FormEvent } from "react";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { siteConfig } from "@/lib/site-config";
import { contactFormDefaultValues, contactFormSchema, type ContactFormValues } from "@/lib/validation";

type Status = "idle" | "submitting" | "success" | "error";

export function Contact() {
  const [values, setValues] = useState<ContactFormValues>(contactFormDefaultValues);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof ContactFormValues, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState<string | null>(null);
  const formId = useId();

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
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof ContactFormValues;
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setStatus("submitting");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        setFormError(data?.error ?? "No hemos podido enviar tu mensaje. Inténtalo de nuevo.");
        setStatus("error");
        return;
      }

      setStatus("success");
      setValues(contactFormDefaultValues);
    } catch {
      setFormError("No hemos podido enviar tu mensaje. Comprueba tu conexión e inténtalo de nuevo.");
      setStatus("error");
    }
  }

  return (
    <section id="contacto" className="bg-brand-paper px-6 py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-16 lg:grid-cols-2">
        <RevealOnScroll>
          <p className="font-heading text-xs font-medium uppercase tracking-[0.3em] text-brand-accent">
            Contacto
          </p>
          <h2 className="mt-4 text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
            Hablemos de tu negocio
          </h2>
          <p className="mt-6 max-w-md text-pretty text-base leading-relaxed text-brand-muted">
            Cuéntanos qué te gustaría automatizar o qué proceso te quita más tiempo. Te
            responderemos en menos de 24-48 horas laborables.
          </p>

          <dl className="mt-10 flex flex-col gap-4 text-sm">
            <div className="flex items-center gap-3">
              <dt className="w-24 flex-none font-medium text-brand-ink">Email</dt>
              <dd>
                <a href={`mailto:${siteConfig.contact.email}`} className="text-brand-muted hover:text-brand-accent">
                  {siteConfig.contact.email}
                </a>
              </dd>
            </div>
            <div className="flex items-center gap-3">
              <dt className="w-24 flex-none font-medium text-brand-ink">Teléfono</dt>
              <dd>
                {siteConfig.contact.phone ? (
                  <a
                    href={`tel:${siteConfig.contact.phoneHref}`}
                    className="text-brand-muted hover:text-brand-accent"
                  >
                    {siteConfig.contact.phone}
                  </a>
                ) : (
                  <span className="text-brand-muted">Próximamente</span>
                )}
              </dd>
            </div>
            <div className="flex items-center gap-3">
              <dt className="w-24 flex-none font-medium text-brand-ink">Ubicación</dt>
              <dd className="text-brand-muted">
                {siteConfig.contact.city}, {siteConfig.contact.country}
              </dd>
            </div>
            <div className="flex items-center gap-3">
              <dt className="w-24 flex-none font-medium text-brand-ink">LinkedIn</dt>
              <dd>
                <a
                  href={siteConfig.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-muted hover:text-brand-accent"
                >
                  Ver perfil
                </a>
              </dd>
            </div>
          </dl>

          <a
            href={siteConfig.booking.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center justify-center rounded-full border border-brand-ink px-6 py-3 text-sm font-semibold text-brand-ink transition-colors duration-200 hover:border-brand-accent hover:text-brand-accent"
          >
            Reservar una llamada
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
              <label htmlFor={`${formId}-website`}>Deja este campo vacío</label>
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
                Nombre
              </label>
              <input
                id={`${formId}-name`}
                name="name"
                type="text"
                required
                autoComplete="name"
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                className="mt-2 w-full rounded-lg border border-black/15 bg-brand-paper px-4 py-3 text-sm outline-none transition-colors focus:border-brand-accent"
                aria-invalid={Boolean(fieldErrors.name)}
              />
              {fieldErrors.name && <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>}
            </div>

            <div>
              <label htmlFor={`${formId}-email`} className="text-sm font-medium text-brand-ink">
                Email
              </label>
              <input
                id={`${formId}-email`}
                name="email"
                type="email"
                required
                autoComplete="email"
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                className="mt-2 w-full rounded-lg border border-black/15 bg-brand-paper px-4 py-3 text-sm outline-none transition-colors focus:border-brand-accent"
                aria-invalid={Boolean(fieldErrors.email)}
              />
              {fieldErrors.email && <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>}
            </div>

            <div>
              <label htmlFor={`${formId}-company`} className="text-sm font-medium text-brand-ink">
                Empresa <span className="text-brand-muted">(opcional)</span>
              </label>
              <input
                id={`${formId}-company`}
                name="company"
                type="text"
                autoComplete="organization"
                value={values.company}
                onChange={(event) => updateField("company", event.target.value)}
                className="mt-2 w-full rounded-lg border border-black/15 bg-brand-paper px-4 py-3 text-sm outline-none transition-colors focus:border-brand-accent"
              />
            </div>

            <div>
              <label htmlFor={`${formId}-message`} className="text-sm font-medium text-brand-ink">
                Mensaje
              </label>
              <textarea
                id={`${formId}-message`}
                name="message"
                required
                rows={5}
                value={values.message}
                onChange={(event) => updateField("message", event.target.value)}
                className="mt-2 w-full rounded-lg border border-black/15 bg-brand-paper px-4 py-3 text-sm outline-none transition-colors focus:border-brand-accent"
                aria-invalid={Boolean(fieldErrors.message)}
              />
              {fieldErrors.message && <p className="mt-1 text-xs text-red-600">{fieldErrors.message}</p>}
            </div>

            <button
              type="submit"
              disabled={status === "submitting"}
              className="mt-2 inline-flex items-center justify-center rounded-full bg-brand-ink px-8 py-3 text-sm font-semibold text-brand-paper transition-colors duration-200 hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === "submitting" ? "Enviando..." : "Enviar mensaje"}
            </button>

            <div id={`${formId}-status`} aria-live="polite">
              {status === "success" && (
                <p className="text-sm text-brand-accent-dark">
                  Gracias. Hemos recibido tu mensaje y te responderemos en breve.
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
