"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { BLOG_TONES, slugify } from "@/data/blog";
import { translateLongWithAi, translateWithAi } from "@/lib/site-texts";

export type PostFormState = { ok?: string; error?: string } | null;

const schema = z.object({
  id: z.coerce.number().int().positive(),
  title: z.string().trim().min(3, "Pon un título.").max(140, "El título es demasiado largo (máx. 140)."),
  slug: z.string().trim().max(80).optional().default(""),
  description: z.string().trim().max(300, "La descripción es demasiado larga (máx. 300).").default(""),
  keyword: z.string().trim().max(100).default(""),
  tone: z.enum(BLOG_TONES.map((tone) => tone.id) as [string, ...string[]]).default("coral"),
  body: z.string().max(100_000, "El artículo es demasiado largo.").default(""),
  intent: z.enum(["guardar", "publicar", "despublicar"]).default("guardar"),
});

function refresh(slug?: string) {
  revalidatePath("/crm/blog", "layout");
  revalidatePath("/blog");
  if (slug) revalidatePath(`/blog/${slug}`);
  revalidatePath("/");
}

export async function createPostAction() {
  await requireUser();
  const db = await getDb();
  const slug = `borrador-${Date.now().toString(36)}`;
  const result = await db.prepare("INSERT INTO posts (slug, title) VALUES (?, 'Nuevo artículo')").bind(slug).run();
  redirect(`/crm/blog/${result.meta.last_row_id}`);
}

export async function savePostAction(_prev: PostFormState, formData: FormData): Promise<PostFormState> {
  await requireUser();
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Revisa los datos." };
  const data = parsed.data;
  const slug = slugify(data.slug || data.title);
  if (!slug) return { error: "La dirección (URL) no es válida." };

  const db = await getDb();
  const clash = await db.prepare("SELECT id FROM posts WHERE slug = ? AND id != ?").bind(slug, data.id).first();
  if (clash) return { error: `Ya hay otro artículo con la dirección /blog/${slug}. Cambia la dirección.` };

  if (data.intent === "publicar") {
    if (data.description.length < 50) return { error: "Antes de publicar, escribe una descripción para Google (mínimo 50 caracteres)." };
    if (data.body.trim().split(/\s+/).length < 150) return { error: "Antes de publicar, el artículo necesita al menos 150 palabras." };
  }

  const status = data.intent === "publicar" ? "publicado" : data.intent === "despublicar" ? "borrador" : null;
  const before = await db.prepare("SELECT slug FROM posts WHERE id = ?").bind(data.id).first<{ slug: string }>();
  if (!before) return { error: "Ese artículo ya no existe." };

  await db
    .prepare(
      `UPDATE posts SET title = ?, slug = ?, description = ?, keyword = ?, tone = ?, body = ?,
         status = COALESCE(?, status),
         published_at = CASE WHEN ? = 'publicado' THEN COALESCE(published_at, datetime('now')) ELSE published_at END,
         updated_at = datetime('now')
       WHERE id = ?`
    )
    .bind(data.title, slug, data.description, data.keyword || null, data.tone, data.body, status, status, data.id)
    .run();

  refresh(slug);
  if (before.slug !== slug) revalidatePath(`/blog/${before.slug}`);
  return {
    ok:
      data.intent === "publicar"
        ? "Publicado. Ya está en la web."
        : data.intent === "despublicar"
          ? "Retirado de la web. Queda como borrador."
          : "Guardado.",
  };
}

export async function deletePostAction(formData: FormData) {
  await requireUser();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;
  const db = await getDb();
  const post = await db.prepare("SELECT slug FROM posts WHERE id = ?").bind(id).first<{ slug: string }>();
  await db.prepare("DELETE FROM posts WHERE id = ?").bind(id).run();
  refresh(post?.slug);
  redirect("/crm/blog");
}

/* ------------------------------------------------------------------ traducciones */

export type TranslationFormState = { ok?: string; error?: string } | null;

const translationSchema = z.object({
  post_id: z.coerce.number().int().positive(),
  lang: z.enum(["ca", "en"]),
  title: z.string().trim().min(3, "Pon un título.").max(140, "El título es demasiado largo (máx. 140)."),
  description: z.string().trim().max(300, "La descripción es demasiado larga (máx. 300).").default(""),
  body: z.string().max(100_000, "El artículo es demasiado largo.").default(""),
  intent: z.enum(["guardar", "publicar", "despublicar"]).default("guardar"),
});

export async function savePostTranslationAction(_prev: TranslationFormState, formData: FormData): Promise<TranslationFormState> {
  await requireUser();
  const parsed = translationSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Revisa los datos." };
  const data = parsed.data;
  const db = await getDb();
  const post = await db.prepare("SELECT slug FROM posts WHERE id = ?").bind(data.post_id).first<{ slug: string }>();
  if (!post) return { error: "Ese artículo ya no existe." };
  if (data.intent === "publicar") {
    if (data.description.length < 50) return { error: "Antes de publicar, escribe la descripción para Google (mínimo 50 caracteres)." };
    if (data.body.trim().split(/\s+/).length < 150) return { error: "Antes de publicar, la traducción necesita al menos 150 palabras." };
  }
  const published = data.intent === "publicar" ? 1 : data.intent === "despublicar" ? 0 : null;
  await db
    .prepare(
      `INSERT INTO post_translations (post_id, lang, title, description, body, published, updated_at)
       VALUES (?, ?, ?, ?, ?, COALESCE(?, 0), datetime('now'))
       ON CONFLICT (post_id, lang) DO UPDATE SET title = excluded.title, description = excluded.description,
         body = excluded.body, published = COALESCE(?, post_translations.published), updated_at = excluded.updated_at`
    )
    .bind(data.post_id, data.lang, data.title, data.description, data.body, published, published)
    .run();
  revalidatePath(`/crm/blog/${data.post_id}`);
  revalidatePath(`/${data.lang}/blog`);
  revalidatePath(`/${data.lang}/blog/${post.slug}`);
  revalidatePath(`/${data.lang}`);
  return {
    ok:
      data.intent === "publicar"
        ? "Traducción publicada. Ya está en la web."
        : data.intent === "despublicar"
          ? "Traducción retirada: en ese idioma se vuelve a mostrar el español."
          : "Traducción guardada.",
  };
}

export type PostTranslationDraft = { ok: true; title: string; description: string; body: string } | { ok: false; error: string };

/** Propone la traducción de un artículo con IA, a partir de lo guardado en español. No guarda. */
export async function translatePostAction(input: { postId: number; lang: "ca" | "en" }): Promise<PostTranslationDraft> {
  await requireUser();
  const lang = input.lang === "ca" ? "ca" : input.lang === "en" ? "en" : null;
  if (!lang || !Number.isInteger(input.postId)) return { ok: false, error: "Datos no válidos." };
  const db = await getDb();
  const post = await db.prepare("SELECT title, description, body FROM posts WHERE id = ?").bind(input.postId).first<{ title: string; description: string; body: string }>();
  if (!post) return { ok: false, error: "Ese artículo ya no existe." };
  try {
    const [title, description, body] = await Promise.all([
      translateWithAi(post.title, lang),
      translateWithAi(post.description, lang),
      translateLongWithAi(post.body, lang),
    ]);
    return { ok: true, title, description, body };
  } catch (error) {
    console.error("[blog] La IA no ha podido traducir:", error);
    return { ok: false, error: "La IA no ha podido traducirlo ahora. Prueba otra vez en un momento." };
  }
}
