"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/crm/actions";

const INITIAL: LoginState = { mode: "login", email: "" };

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      {children}
    </label>
  );
}

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, INITIAL);

  return (
    <form action={formAction} className="mt-6 flex flex-col gap-4">
      {state.mode === "login" && (
        <>
          <Field label="Email">
            <input name="email" type="email" required autoComplete="username" defaultValue={state.email} className="crm-input" placeholder="tu@email.com" />
          </Field>
          <Field label="Contraseña">
            <input name="password" type="password" required autoComplete="current-password" className="crm-input" />
          </Field>
          <button name="intent" value="login" disabled={pending} className="crm-btn-primary">
            {pending ? "Entrando…" : "Entrar"}
          </button>
          <div className="flex flex-col items-center gap-1 border-t border-black/5 pt-4 text-sm">
            <button name="intent" value="setup" formNoValidate className="font-medium text-brand-indigo-deep hover:underline">
              Crear cuenta
            </button>
            <button name="intent" value="setup" formNoValidate className="text-brand-muted hover:text-brand-ink">
              He olvidado la contraseña
            </button>
          </div>
        </>
      )}

      {state.mode === "setup-email" && (
        <>
          <p className="text-sm text-brand-muted">
            Para crear tu cuenta (o poner una contraseña nueva) te enviamos un código al email. Solo hace falta esta vez.
          </p>
          <Field label="Email">
            <input name="email" type="email" required autoComplete="username" defaultValue={state.email} className="crm-input" placeholder="tu@email.com" />
          </Field>
          <button name="intent" value="send-code" disabled={pending} className="crm-btn-primary">
            {pending ? "Enviando…" : "Enviarme el código"}
          </button>
          <button name="intent" value="back" formNoValidate className="text-sm text-brand-muted hover:text-brand-ink">
            ← Ya tengo contraseña
          </button>
        </>
      )}

      {state.mode === "setup-code" && (
        <>
          {state.info && <p className="rounded-xl bg-brand-mist px-4 py-3 text-sm text-brand-ink">{state.info}</p>}
          {/* El gestor de contraseñas necesita ver el email para guardarlo junto a la contraseña. */}
          <Field label="Email">
            <input name="email" type="email" readOnly autoComplete="username" value={state.email} className="crm-input bg-brand-paper text-brand-muted" />
          </Field>
          <Field label="Código del email">
            <input
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              maxLength={7}
              autoFocus
              className="crm-input text-center font-heading text-xl tracking-[0.4em]"
              placeholder="······"
            />
          </Field>
          <Field label="Elige tu contraseña">
            <input name="password" type="password" required minLength={8} autoComplete="new-password" className="crm-input" placeholder="Mínimo 8 caracteres" />
          </Field>
          <Field label="Repítela">
            <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className="crm-input" />
          </Field>
          <button name="intent" value="set-password" disabled={pending} className="crm-btn-primary">
            {pending ? "Guardando…" : "Guardar y entrar"}
          </button>
          <button name="intent" value="setup" formNoValidate className="text-sm text-brand-muted hover:text-brand-ink">
            No me ha llegado: pedir otro código
          </button>
        </>
      )}

      {state.error && (
        <p role="alert" className="text-sm font-medium text-[#c2410c]">
          {state.error}
        </p>
      )}
    </form>
  );
}
