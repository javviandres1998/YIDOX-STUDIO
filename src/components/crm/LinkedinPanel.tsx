"use client";

import { useActionState, useState } from "react";
import {
  markLinkedinPostedAction,
  requestLinkedinAction,
  saveLinkedinAction,
  type LinkedinState,
} from "@/app/crm/blog-actions";

const SHARE_URL = "https://www.linkedin.com/feed/?shareActive=true&text=";

type Props = {
  postId: number;
  published: boolean;
  text: string | null;
  status: string | null;
  postedAt: string | null;
  photoIdea: string | null;
  /** De qué proyecto habla el post (según el turno). */
  project: string | null;
  /** Lo que ha traído el enlace del post a la web. */
  totals: { visitors: number; leads: number; downloads: number };
};

/** Post de LinkedIn de un artículo: lo escribe n8n y Javier lo publica él mismo. */
export function LinkedinPanel({ postId, published, text, status, postedAt, photoIdea, project, totals }: Props) {
  const [draft, setDraft] = useState(text ?? "");
  const [copied, setCopied] = useState(false);
  const [askState, ask, asking] = useActionState<LinkedinState, FormData>(requestLinkedinAction, null);
  const [saveState, save, saving] = useActionState<LinkedinState, FormData>(saveLinkedinAction, null);
  const dirty = draft.trim() !== (text ?? "").trim();
  const waiting = status === "esperando" && !text;

  async function copyAndOpen() {
    // Copia el texto por si acaso (sin esperar: el menú de compartir tiene que abrirse al momento).
    navigator.clipboard
      ?.writeText(draft)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 6000);
      })
      .catch(() => {});
    // En el móvil la app de LinkedIn ignora el texto de la dirección: usamos el menú
    // de compartir del teléfono, que abre la ventana de publicar con el texto puesto.
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (touch && typeof navigator.share === "function") {
      try {
        await navigator.share({ text: draft });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    window.open(SHARE_URL + encodeURIComponent(draft), "_blank", "noopener");
  }

  return (
    <section id="linkedin" className="crm-card mt-6 scroll-mt-24 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-crm-text">Post de LinkedIn</h2>
          <p className="mt-1 text-sm text-crm-muted">
            Al publicar el artículo, n8n escribe el post en primera persona, sobre lo que has construido, y te avisa al móvil. Lo revisas, le pones tu foto o portada y lo publicas tú en LinkedIn.
          </p>
        </div>
        {status === "publicado" ? (
          <span className="rounded-full bg-brand-teal/15 px-2.5 py-1 text-xs font-semibold text-crm-positive ring-1 ring-inset ring-brand-teal/40">
            Publicado en LinkedIn{postedAt ? ` el ${new Date(postedAt.replace(" ", "T") + "Z").toLocaleDateString("es-ES")}` : ""}
          </span>
        ) : text ? (
          <span className="rounded-full bg-crm-warn/15 px-2.5 py-1 text-xs font-semibold text-crm-warn ring-1 ring-inset ring-crm-warn/40">Listo para publicar</span>
        ) : null}
      </div>

      {status === "publicado" ? (
        <p className="rounded-lg bg-crm-sunken px-4 py-3 text-sm text-crm-text">
          Desde este post han entrado <strong>{totals.visitors}</strong> {totals.visitors === 1 ? "persona" : "personas"} a la web
          {totals.leads ? ` · ${totals.leads} ${totals.leads === 1 ? "solicitud" : "solicitudes"}` : ""}
          {totals.downloads ? ` · ${totals.downloads} ${totals.downloads === 1 ? "guía descargada" : "guías descargadas"}` : ""}.
        </p>
      ) : null}

      {!published ? (
        <p className="rounded-lg bg-crm-sunken px-4 py-3 text-sm text-crm-muted">Cuando publiques el artículo, aquí aparecerá el post de LinkedIn.</p>
      ) : waiting ? (
        <p className="rounded-lg bg-crm-sunken px-4 py-3 text-sm text-crm-muted">n8n lo está escribiendo. Tarda un minuto: recarga la página o espera el aviso en el móvil.</p>
      ) : null}

      {published && text && photoIdea ? (
        <div className="rounded-lg border border-crm-line bg-crm-sunken px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-crm-muted">Idea para tu foto o portada</p>
          <p className="mt-1 text-sm text-crm-text">{photoIdea}</p>
          {project ? <p className="mt-2 text-xs text-crm-muted">Este post habla de: {project}</p> : null}
        </div>
      ) : null}

      {published && (text || draft) ? (
        <form action={save} className="space-y-3">
          <input type="hidden" name="id" value={postId} />
          <textarea
            name="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={12}
            maxLength={3000}
            className="crm-input resize-y text-sm leading-relaxed"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={copyAndOpen} disabled={!draft.trim()} className="crm-btn-primary disabled:opacity-40">
              {copied ? "Copiado. Si no sale escrito, pégalo" : "Publicar en LinkedIn"}
            </button>
            {dirty ? (
              <button className="crm-btn" disabled={saving}>
                {saving ? "Guardando…" : "Guardar cambios"}
              </button>
            ) : null}
            <span className="ml-auto text-xs tabular-nums text-crm-muted">{draft.length} / 3000</span>
          </div>
          <p className="text-xs text-crm-muted">
            En el móvil se abre el menú de compartir: elige LinkedIn y el texto aparece ya escrito. En el ordenador se abre LinkedIn con la publicación preparada. El texto también queda copiado, por si acaso.
          </p>
          {saveState?.error ? <p className="text-sm text-crm-hot">{saveState.error}</p> : null}
          {saveState?.ok && !dirty ? <p className="text-sm text-crm-positive">{saveState.ok}</p> : null}
        </form>
      ) : null}

      {published ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-crm-line pt-4">
          {text ? (
            <form action={markLinkedinPostedAction}>
              <input type="hidden" name="id" value={postId} />
              {status === "publicado" ? <input type="hidden" name="undo" value="1" /> : null}
              <button className="crm-btn">{status === "publicado" ? "Desmarcar" : "Ya lo he publicado en LinkedIn"}</button>
            </form>
          ) : null}
          <form action={ask}>
            <input type="hidden" name="id" value={postId} />
            <button className="crm-btn" disabled={asking}>
              {asking ? "Pidiendo…" : text ? "Pedir otro distinto" : "Pedir el post a n8n"}
            </button>
          </form>
          {askState?.error ? <p className="text-sm text-crm-hot">{askState.error}</p> : null}
          {askState?.ok ? <p className="text-sm text-crm-positive">{askState.ok}</p> : null}
        </div>
      ) : null}
    </section>
  );
}
