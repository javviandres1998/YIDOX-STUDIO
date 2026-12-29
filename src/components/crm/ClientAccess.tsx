"use client";

import { useState, useTransition } from "react";
import { ACCESS_KINDS, accessKind } from "@/data/accesos";
import { createAccessAction, deleteAccessAction, revealAccessAction, updateAccessAction } from "@/app/crm/actions";
import { ConfirmButton } from "@/components/crm/ConfirmButton";

export type AccessRow = {
  id: number;
  kind: string;
  label: string;
  url: string | null;
  username: string | null;
  has_secret: number;
  notes: string | null;
};

function withProtocol(url: string) {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

function CopyButton({ value, label = "Copiar" }: { value: string | (() => Promise<string | null>); label?: string }) {
  const [state, setState] = useState<"idle" | "done" | "error">("idle");
  return (
    <button
      type="button"
      className="text-xs font-medium text-crm-link hover:underline"
      onClick={async () => {
        try {
          const text = typeof value === "string" ? value : await value();
          if (text === null) throw new Error("sin valor");
          await navigator.clipboard.writeText(text);
          setState("done");
        } catch {
          setState("error");
        }
        setTimeout(() => setState("idle"), 1600);
      }}
    >
      {state === "done" ? "Copiado ✓" : state === "error" ? "No se pudo" : label}
    </button>
  );
}

function AccessFields({ access }: { access?: AccessRow }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 [&>*]:min-w-0">
        <select name="kind" defaultValue={access?.kind ?? "dominio"} className="crm-input" aria-label="Tipo de acceso">
          {ACCESS_KINDS.map((kind) => (
            <option key={kind.id} value={kind.id}>
              {kind.label}
            </option>
          ))}
        </select>
        <input name="label" required defaultValue={access?.label} placeholder="Nombre, ej.: Hostinger" className="crm-input" />
      </div>
      <input name="url" defaultValue={access?.url ?? ""} placeholder="Dirección de acceso (opcional)" className="crm-input" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 [&>*]:min-w-0">
        <input name="username" defaultValue={access?.username ?? ""} placeholder="Usuario o email" autoComplete="off" className="crm-input" />
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder={access?.has_secret ? "Nueva contraseña (vacío = no cambia)" : "Contraseña"}
          className="crm-input"
        />
      </div>
      <textarea name="notes" rows={2} defaultValue={access?.notes ?? ""} placeholder="Notas: PIN, 2FA en el móvil de…, renovación…" className="crm-input" />
    </>
  );
}

function AccessItem({ access }: { access: AccessRow }) {
  const [secret, setSecret] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();

  const fetchSecret = async () => {
    const result = await revealAccessAction(access.id);
    if (!result.ok) {
      setError(result.error);
      return null;
    }
    return result.value;
  };

  if (editing) {
    return (
      <li className="py-4">
        <form
          action={async (formData) => {
            await updateAccessAction(formData);
            setSecret(null);
            setEditing(false);
          }}
          className="flex flex-col gap-3"
        >
          <input type="hidden" name="id" value={access.id} />
          <AccessFields access={access} />
          {access.has_secret ? (
            <label className="flex items-center gap-2 text-xs text-crm-muted">
              <input type="checkbox" name="clearPassword" /> Quitar la contraseña guardada
            </label>
          ) : null}
          <div className="flex flex-wrap items-center gap-3">
            <button className="crm-btn-primary">Guardar</button>
            <button type="button" className="crm-btn" onClick={() => setEditing(false)}>
              Cancelar
            </button>
            <span className="flex-1" />
            <ConfirmButton message={`¿Borrar el acceso «${access.label}»?`} formAction={deleteAccessAction}>
              Borrar
            </ConfirmButton>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="py-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{access.label}</p>
          <p className="text-xs text-crm-muted">{accessKind(access.kind).label}</p>
        </div>
        <button type="button" onClick={() => setEditing(true)} className="text-xs text-crm-muted hover:text-crm-link">
          Editar
        </button>
      </div>
      <dl className="mt-2 flex flex-col gap-1.5 text-sm">
        {access.url && (
          <div className="flex items-center gap-3">
            <dt className="w-20 flex-none text-xs text-crm-muted">Acceso</dt>
            <dd className="min-w-0 flex-1 truncate">
              <a href={withProtocol(access.url)} target="_blank" rel="noopener noreferrer" className="text-crm-link hover:underline">
                {access.url.replace(/^https?:\/\//i, "")}
              </a>
            </dd>
          </div>
        )}
        {access.username && (
          <div className="flex items-center gap-3">
            <dt className="w-20 flex-none text-xs text-crm-muted">Usuario</dt>
            <dd className="min-w-0 flex-1 truncate">{access.username}</dd>
            <CopyButton value={access.username} />
          </div>
        )}
        {access.has_secret ? (
          <div className="flex items-center gap-3">
            <dt className="w-20 flex-none text-xs text-crm-muted">Contraseña</dt>
            <dd className="min-w-0 flex-1 truncate font-mono text-[13px]">{secret ?? "••••••••••"}</dd>
            <button
              type="button"
              disabled={pending}
              className="text-xs font-medium text-crm-link hover:underline disabled:opacity-60"
              onClick={() =>
                secret
                  ? setSecret(null)
                  : startTransition(async () => {
                      setError(null);
                      setSecret(await fetchSecret());
                    })
              }
            >
              {secret ? "Ocultar" : pending ? "…" : "Ver"}
            </button>
            <CopyButton value={() => (secret ? Promise.resolve(secret) : fetchSecret())} />
          </div>
        ) : null}
        {access.notes && <p className="whitespace-pre-line text-xs text-crm-muted">{access.notes}</p>}
        {error && <p className="text-xs text-crm-hot">{error}</p>}
      </dl>
    </li>
  );
}

/** Panel de accesos del cliente: dominio, hosting, correo… con la contraseña cifrada. */
export function ClientAccess({ clientId, items }: { clientId: number; items: AccessRow[] }) {
  return (
    <>
      {items.length === 0 ? (
        <p className="text-sm text-crm-muted">Dominio, hosting, correo, panel de la web… Las contraseñas se guardan cifradas.</p>
      ) : (
        <ul className="-my-3.5 divide-y divide-crm-line">
          {items.map((access) => (
            <AccessItem key={access.id} access={access} />
          ))}
        </ul>
      )}
      <details className="mt-4 border-t border-crm-line pt-4">
        <summary className="cursor-pointer text-sm font-medium text-crm-link">+ Añadir acceso</summary>
        <form
          action={async (formData) => {
            await createAccessAction(formData);
          }}
          className="mt-4 flex flex-col gap-3"
        >
          <input type="hidden" name="clientId" value={clientId} />
          <AccessFields />
          <div>
            <button className="crm-btn-primary">Guardar acceso</button>
          </div>
        </form>
      </details>
    </>
  );
}
