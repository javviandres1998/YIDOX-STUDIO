"use client";

import { useActionState, useState, useTransition } from "react";
import { savePostTranslationAction, translatePostAction, type TranslationFormState } from "@/app/crm/blog-actions";
import { readingMinutes, wordCount } from "@/data/blog";
import { Markdown } from "@/components/Markdown";
import type { PostTranslation } from "@/lib/blog";

const LANGS = [
  { id: "en", label: "English", path: "/en" },
  { id: "ca", label: "Català", path: "/ca" },
] as const;

type Lang = (typeof LANGS)[number]["id"];

function TranslationForm({
  postId,
  slug,
  lang,
  saved,
  spanishPublished,
}: {
  postId: number;
  slug: string;
  lang: (typeof LANGS)[number];
  saved?: PostTranslation;
  spanishPublished: boolean;
}) {
  const [state, action, pending] = useActionState<TranslationFormState, FormData>(savePostTranslationAction, null);
  const [title, setTitle] = useState(saved?.title ?? "");
  const [description, setDescription] = useState(saved?.description ?? "");
  const [body, setBody] = useState(saved?.body ?? "");
  const [preview, setPreview] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiDone, setAiDone] = useState(false);
  const [translating, startTranslate] = useTransition();
  const published = saved?.published === 1;

  const translate = () => {
    if ((title || body) && !confirm("¿Sustituir lo que hay escrito por la traducción de la IA?")) return;
    startTranslate(async () => {
      setAiError(null);
      setAiDone(false);
      const result = await translatePostAction({ postId, lang: lang.id });
      if (!result.ok) {
        setAiError(result.error);
        return;
      }
      setTitle(result.title);
      setDescription(result.description);
      setBody(result.body);
      setAiDone(true);
    });
  };

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="post_id" value={postId} />
      <input type="hidden" name="lang" value={lang.id} />

      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-auto text-sm text-crm-muted">
          Estado:{" "}
          <strong className={published ? "text-crm-positive" : "text-crm-warn"}>
            {published ? "en la web" : saved ? "borrador" : "sin traducir"}
          </strong>
          {!published && " · mientras tanto, en este idioma se muestra el artículo en español con un aviso."}
        </p>
        <button type="button" onClick={translate} disabled={translating || pending} className="crm-btn">
          {translating ? "Traduciendo… (hasta 1 minuto)" : "Traducir todo con IA"}
        </button>
      </div>
      {aiError && <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-crm-hot">{aiError}</p>}
      {aiDone && (
        <p role="status" className="rounded-lg bg-crm-warn/10 px-3 py-2 text-sm text-crm-warn">
          Traducción propuesta por la IA a partir del español guardado. Léela antes de publicar.
        </p>
      )}

      <label className="block">
        <span className="crm-label">Título</span>
        <input name="title" value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={140} lang={lang.id} className="crm-input mt-1.5 text-base font-medium" />
      </label>
      <label className="block">
        <span className="crm-label">Descripción para Google</span>
        <textarea name="description" value={description} onChange={(event) => setDescription(event.target.value)} rows={2} maxLength={300} lang={lang.id} className="crm-input mt-1.5" />
        <span className="mt-1 block text-right text-xs tabular-nums text-crm-muted">{description.length} / 120–160</span>
      </label>
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <span className="crm-label !mb-0">Artículo</span>
          <span className="flex items-center gap-3 text-xs text-crm-muted">
            {wordCount(body)} palabras · {readingMinutes(body)} min
            <button type="button" onClick={() => setPreview(!preview)} className="font-medium text-crm-link hover:underline">
              {preview ? "Escribir" : "Vista previa"}
            </button>
          </span>
        </div>
        <textarea name="body" value={body} onChange={(event) => setBody(event.target.value)} hidden={preview} rows={22} lang={lang.id} className="crm-input font-mono text-sm leading-relaxed" />
        {preview && (
          <div lang={lang.id} className="rounded-xl bg-[#f5f3ef] px-5 py-6 sm:px-8">
            <Markdown source={body} />
          </div>
        )}
      </div>

      {state?.error && <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-crm-hot">{state.error}</p>}
      {state?.ok && <p role="status" className="rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-crm-positive">{state.ok}</p>}

      <div className="flex flex-wrap gap-2">
        {!published ? (
          <>
            <button name="intent" value="publicar" disabled={pending || translating} className="crm-btn-primary">
              Publicar en {lang.label}
            </button>
            <button name="intent" value="guardar" disabled={pending || translating} className="crm-btn">Guardar borrador</button>
          </>
        ) : (
          <>
            <button name="intent" value="guardar" disabled={pending || translating} className="crm-btn-primary">Guardar cambios</button>
            {spanishPublished && (
              <a href={`${lang.path}/blog/${slug}`} target="_blank" rel="noopener noreferrer" className="crm-btn">Ver en la web ↗</a>
            )}
            <button name="intent" value="despublicar" disabled={pending || translating} className="crm-btn">Retirar de la web</button>
          </>
        )}
      </div>
      {!spanishPublished && <p className="text-xs text-crm-muted">La traducción solo se ve en la web cuando el artículo en español está publicado.</p>}
    </form>
  );
}

export function PostTranslations({
  postId,
  slug,
  translations,
  spanishPublished,
}: {
  postId: number;
  slug: string;
  translations: PostTranslation[];
  spanishPublished: boolean;
}) {
  const [tab, setTab] = useState<Lang>("en");
  return (
    <section className="crm-card mt-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-medium">Traducciones</h2>
          <p className="text-sm text-crm-muted">El artículo en inglés y en catalán. Guarda antes el español: la IA traduce lo que está guardado.</p>
        </div>
        <div className="flex gap-1" role="tablist">
          {LANGS.map((item) => {
            const saved = translations.find((translation) => translation.lang === item.id);
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium ${tab === item.id ? "bg-crm-sunken text-crm-text" : "text-crm-muted hover:text-crm-text"}`}
              >
                {item.label}
                <span className={`ml-1.5 inline-block h-2 w-2 rounded-full ${saved?.published ? "bg-crm-positive" : saved ? "bg-crm-warn" : "bg-crm-line"}`} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>
      {LANGS.map((item) => (
        <div key={item.id} hidden={tab !== item.id}>
          <TranslationForm
            postId={postId}
            slug={slug}
            lang={item}
            saved={translations.find((translation) => translation.lang === item.id)}
            spanishPublished={spanishPublished}
          />
        </div>
      ))}
    </section>
  );
}
