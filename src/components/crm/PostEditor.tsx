"use client";

import { useActionState, useState } from "react";
import { savePostAction, deletePostAction, type PostFormState } from "@/app/crm/blog-actions";
import { BLOG_TONES, readingMinutes, slugify, wordCount } from "@/data/blog";
import { Markdown } from "@/components/Markdown";
import { BlogCover } from "@/components/blog/BlogCover";
import { ConfirmButton } from "@/components/crm/ConfirmButton";
import type { Post } from "@/lib/blog";

const HELP = [
  ["## Título", "apartado"],
  ["### Subtítulo", "subapartado"],
  ["**negrita**", "negrita"],
  ["*cursiva*", "cursiva"],
  ["- punto", "lista"],
  ["1. paso", "lista numerada"],
  ["[texto](/#precios)", "enlace"],
  ["> frase", "destacado"],
  ["| a | b |", "tabla"],
];

function Counter({ value, min, max }: { value: number; min: number; max: number }) {
  const tone = value === 0 ? "text-crm-muted" : value < min || value > max ? "text-crm-warn" : "text-crm-positive";
  return (
    <span className={`text-xs tabular-nums ${tone}`}>
      {value} / {min}–{max}
    </span>
  );
}

export function PostEditor({ post }: { post: Post }) {
  const [state, action, pending] = useActionState<PostFormState, FormData>(savePostAction, null);
  const [title, setTitle] = useState(post.title);
  const [slug, setSlug] = useState(post.slug.startsWith("borrador-") ? "" : post.slug);
  const [description, setDescription] = useState(post.description);
  const [keyword, setKeyword] = useState(post.keyword ?? "");
  const [tone, setTone] = useState(post.tone);
  const [body, setBody] = useState(post.body);
  const [tab, setTab] = useState<"escribir" | "vista">("escribir");
  const published = post.status === "publicado";
  const finalSlug = slugify(slug || title);
  const words = wordCount(body);
  const keywordMissing = keyword && !`${title} ${description}`.toLowerCase().includes(keyword.toLowerCase());

  return (
    <form action={action} className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_20rem] [&>*]:min-w-0">
      <input type="hidden" name="id" value={post.id} />
      <div className="space-y-6">
        <section className="crm-card space-y-4">
          <label className="block">
            <span className="crm-label">Título</span>
            <input name="title" value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={140} className="crm-input mt-1.5 text-base font-medium" />
            <span className="mt-1 flex justify-end"><Counter value={title.length} min={30} max={65} /></span>
          </label>
          <label className="block">
            <span className="crm-label">Descripción para Google</span>
            <textarea name="description" value={description} onChange={(event) => setDescription(event.target.value)} rows={2} maxLength={300} className="crm-input mt-1.5" placeholder="Lo que sale debajo del título en Google. Una o dos frases que den ganas de entrar." />
            <span className="mt-1 flex justify-end"><Counter value={description.length} min={120} max={160} /></span>
          </label>
        </section>

        <section className="crm-card !p-0">
          <div className="flex items-center justify-between gap-3 border-b border-crm-line px-4 py-2">
            <div className="flex gap-1" role="tablist">
              {(["escribir", "vista"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={tab === item}
                  onClick={() => setTab(item)}
                  className={`rounded-full px-3 py-1.5 text-sm font-medium ${tab === item ? "bg-crm-sunken text-crm-text" : "text-crm-muted hover:text-crm-text"}`}
                >
                  {item === "escribir" ? "Escribir" : "Vista previa"}
                </button>
              ))}
            </div>
            <span className="text-xs text-crm-muted">{words} palabras · {readingMinutes(body)} min</span>
          </div>
          <textarea name="body" value={body} onChange={(event) => setBody(event.target.value)} hidden={tab !== "escribir"} rows={28} className="block w-full resize-y bg-transparent px-5 py-4 font-mono text-sm leading-relaxed text-crm-text outline-none" placeholder="Escribe aquí el artículo…" />
          {tab === "vista" && (
            <div className="bg-[#f5f3ef] px-5 py-8 sm:px-10">
              <div className="mx-auto max-w-2xl">
                <BlogCover title={title} tone={tone} size="hero" className="mb-10" />
                <Markdown source={body} />
              </div>
            </div>
          )}
        </section>
      </div>

      <aside className="space-y-6">
        <section className="crm-card space-y-3">
          <p className="text-sm text-crm-muted">
            Estado: <strong className={published ? "text-crm-positive" : "text-crm-warn"}>{published ? "en la web" : "borrador"}</strong>
          </p>
          {state?.error && <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-crm-hot">{state.error}</p>}
          {state?.ok && <p role="status" className="rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-crm-positive">{state.ok}</p>}
          <div className="flex flex-col gap-2">
            {!published ? (
              <>
                <button name="intent" value="publicar" disabled={pending} className="crm-btn-primary w-full">Publicar en la web</button>
                <button name="intent" value="guardar" disabled={pending} className="crm-btn w-full">Guardar borrador</button>
              </>
            ) : (
              <>
                <button name="intent" value="guardar" disabled={pending} className="crm-btn-primary w-full">Guardar cambios</button>
                <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className="crm-btn w-full text-center">Ver en la web ↗</a>
                <button name="intent" value="despublicar" disabled={pending} className="crm-btn w-full">Retirar de la web</button>
              </>
            )}
          </div>
        </section>

        <section className="crm-card space-y-4">
          <label className="block">
            <span className="crm-label">Dirección</span>
            <input name="slug" value={slug} onChange={(event) => setSlug(event.target.value)} placeholder={slugify(title)} className="crm-input mt-1.5 font-mono text-xs" />
            <span className="mt-1 block truncate text-xs text-crm-muted">yidox-studio.cloud/blog/{finalSlug}</span>
            {published && post.slug !== finalSlug && <span className="mt-1 block text-xs text-crm-warn">Cambiar la dirección de un artículo publicado rompe los enlaces que ya existan.</span>}
          </label>
          <label className="block">
            <span className="crm-label">Búsqueda principal</span>
            <input name="keyword" value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="precio página web pyme" className="crm-input mt-1.5" />
            <span className="mt-1 block text-xs text-crm-muted">
              {keywordMissing ? "Consejo: incluye esta búsqueda en el título o en la descripción." : "Lo que escribiría en Google quien debería encontrar este artículo."}
            </span>
          </label>
          <fieldset>
            <legend className="crm-label">Color de la portada</legend>
            <div className="mt-2 flex gap-2">
              {BLOG_TONES.map((item) => (
                <label key={item.id} className="cursor-pointer">
                  <input type="radio" name="tone" value={item.id} checked={tone === item.id} onChange={() => setTone(item.id)} className="peer sr-only" />
                  <span className="block h-8 w-8 rounded-full ring-2 ring-transparent ring-offset-2 ring-offset-[var(--crm-surface)] peer-checked:ring-crm-text peer-focus-visible:ring-crm-link" style={{ backgroundColor: item.color }} title={item.label} />
                </label>
              ))}
            </div>
          </fieldset>
          <BlogCover title={title} tone={tone} />
        </section>

        <details className="crm-card">
          <summary className="cursor-pointer text-sm font-medium text-crm-text">Cómo dar formato</summary>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-xs">
            {HELP.map(([code, label]) => (
              <div key={code} className="contents">
                <dt><code className="rounded bg-crm-sunken px-1.5 py-0.5 font-mono">{code}</code></dt>
                <dd className="text-crm-muted">{label}</dd>
              </div>
            ))}
          </dl>
        </details>

        <ConfirmButton message="¿Borrar este artículo? Si está publicado, desaparece de la web." formAction={deletePostAction} className="crm-btn-danger w-full">
          Borrar artículo
        </ConfirmButton>
      </aside>
    </form>
  );
}
