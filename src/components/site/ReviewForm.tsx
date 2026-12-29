"use client";

import { useActionState, useState } from "react";
import { submitReviewAction, type ReviewFormState } from "@/app/crm/actions";

function Thanks({ googleReviewUrl }: { googleReviewUrl?: string }) {
  return (
    <div className="text-center">
      <p className="text-4xl" aria-hidden="true">
        🙌
      </p>
      <h1 className="mt-4 font-heading text-2xl font-medium">¡Muchas gracias!</h1>
      <p className="mt-3 text-brand-muted">Hemos recibido tu opinión.</p>
      {googleReviewUrl && (
        <div className="mt-8 rounded-2xl bg-brand-paper p-6">
          <p className="text-sm text-brand-muted">¿Nos ayudas un poco más? Copia tu opinión y déjala también en Google: es lo que más nos ayuda.</p>
          <a
            href={googleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-ink px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-indigo-deep"
          >
            Dejar reseña en Google ↗
          </a>
        </div>
      )}
    </div>
  );
}

export function ReviewForm({
  token,
  googleReviewUrl,
  company,
  alreadyAnswered = false,
}: {
  token: string;
  googleReviewUrl: string;
  company?: string;
  alreadyAnswered?: boolean;
}) {
  const [state, action, pending] = useActionState<ReviewFormState, FormData>(submitReviewAction, { status: "idle" });
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);

  if (alreadyAnswered || state.status === "done") return <Thanks googleReviewUrl={state.googleReviewUrl ?? googleReviewUrl} />;

  const shown = hover || rating;
  return (
    <form action={action} className="mt-8 flex flex-col gap-5">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="rating" value={rating} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <fieldset>
        <legend className="text-sm font-medium">Tu valoración</legend>
        <div className="mt-2 flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              aria-label={`${value} de 5`}
              aria-pressed={rating === value}
              onClick={() => setRating(value)}
              onMouseEnter={() => setHover(value)}
              className={`text-4xl leading-none transition-transform hover:scale-110 ${value <= shown ? "text-amber-400" : "text-black/15"}`}
            >
              ★
            </button>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-2 text-sm font-medium">
        ¿Qué te ha parecido trabajar con nosotros?
        <textarea
          name="quote"
          required
          minLength={10}
          maxLength={1200}
          rows={5}
          placeholder="Qué problema teníais, qué cambió y qué destacarías…"
          className="rounded-xl border border-black/15 bg-white px-4 py-3 text-base font-normal outline-none focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20"
        />
      </label>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-medium">
          Tu nombre
          <input
            name="author"
            required
            maxLength={80}
            autoComplete="name"
            className="rounded-xl border border-black/15 bg-white px-4 py-3 text-base font-normal outline-none focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium">
          Cargo (opcional)
          <input
            name="role"
            maxLength={80}
            placeholder={company ? `Gerente de ${company}` : "Gerente"}
            className="rounded-xl border border-black/15 bg-white px-4 py-3 text-base font-normal outline-none focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20"
          />
        </label>
      </div>

      <label className="flex items-start gap-3 text-sm text-brand-muted">
        <input type="checkbox" name="consent" defaultChecked className="mt-0.5 h-4 w-4 accent-brand-indigo" />
        Podéis publicar mi opinión en yidox-studio.cloud con mi nombre{company ? ` y el de ${company}` : ""}.
      </label>

      {state.status === "error" && <p className="text-sm font-medium text-red-600">{state.error}</p>}

      <button
        disabled={pending}
        className="rounded-full bg-brand-coral px-6 py-3.5 font-semibold text-brand-ink transition-colors hover:bg-brand-accent-dark disabled:opacity-60"
      >
        {pending ? "Enviando…" : "Enviar opinión"}
      </button>
    </form>
  );
}
