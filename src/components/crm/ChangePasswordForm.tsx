"use client";

import { useActionState } from "react";
import { changePasswordAction, type PasswordState } from "@/app/crm/actions";

export function ChangePasswordForm({ email }: { email: string }) {
  const [state, formAction, pending] = useActionState<PasswordState, FormData>(changePasswordAction, {});
  return (
    <form action={formAction} className="mt-4 grid gap-3 sm:grid-cols-3">
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      <input name="current" type="password" required autoComplete="current-password" placeholder="Contraseña actual" className="crm-input" />
      <input name="next" type="password" required minLength={8} autoComplete="new-password" placeholder="Nueva (mín. 8)" className="crm-input" />
      <input name="confirm" type="password" required minLength={8} autoComplete="new-password" placeholder="Repite la nueva" className="crm-input" />
      <div className="flex items-center gap-3 sm:col-span-3">
        <button disabled={pending} className="crm-btn">
          {pending ? "Guardando…" : "Cambiar contraseña"}
        </button>
        {state.saved && <span className="text-sm text-brand-teal-deep">Contraseña cambiada ✓</span>}
        {state.error && <span className="text-sm text-[#c2410c]">{state.error}</span>}
      </div>
    </form>
  );
}
