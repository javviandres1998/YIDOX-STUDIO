import "server-only";
import { getDb } from "@/lib/db";

export type Post = {
  id: number;
  slug: string;
  title: string;
  description: string;
  keyword: string | null;
  body: string;
  tone: string;
  status: "borrador" | "publicado";
  published_at: string | null;
  created_at: string;
  updated_at: string;
  /** manual | n8n (borrador escrito por n8n). */
  source?: string;
  topic_id?: number | null;
  linkedin_text?: string | null;
  /** NULL | esperando | listo | publicado */
  linkedin_status?: string | null;
  linkedin_at?: string | null;
  /** Idea de foto o portada para acompañar el post de LinkedIn. */
  linkedin_photo?: string | null;
  /** Protagonista del post de LinkedIn (slug del caso o "servicio"). */
  linkedin_project?: string | null;
  /** Cifras del borrador de n8n que no salen de los datos reales. */
  review_notes?: string | null;
};

export type PostSummary = Pick<Post, "id" | "slug" | "title" | "description" | "tone" | "published_at" | "updated_at"> & {
  words: number;
  /** Idioma del texto que se muestra (si no hay traducción publicada, "es"). */
  lang?: string;
};

const SUMMARY_COLUMNS =
  "id, slug, title, description, tone, published_at, updated_at, (LENGTH(body) - LENGTH(REPLACE(body, ' ', '')) + 1) AS words";

/**
 * Artículos publicados, del más reciente al más antiguo. En catalán o inglés se muestra
 * la traducción publicada de cada uno y, si no la tiene, el artículo en español.
 */
export async function getPublishedPosts(limit = 50, lang: string = "es"): Promise<PostSummary[]> {
  try {
    const db = await getDb();
    if (lang === "es") {
      const { results } = await db
        .prepare(`SELECT ${SUMMARY_COLUMNS}, 'es' AS lang FROM posts WHERE status = 'publicado' ORDER BY published_at DESC LIMIT ?`)
        .bind(limit)
        .all<PostSummary>();
      return results;
    }
    const { results } = await db
      .prepare(
        `SELECT p.id, p.slug, COALESCE(t.title, p.title) AS title, COALESCE(t.description, p.description) AS description,
                p.tone, p.published_at, MAX(p.updated_at, COALESCE(t.updated_at, '')) AS updated_at,
                (LENGTH(COALESCE(t.body, p.body)) - LENGTH(REPLACE(COALESCE(t.body, p.body), ' ', '')) + 1) AS words,
                CASE WHEN t.post_id IS NULL THEN 'es' ELSE ? END AS lang
         FROM posts p
         LEFT JOIN post_translations t ON t.post_id = p.id AND t.lang = ? AND t.published = 1
         WHERE p.status = 'publicado' ORDER BY p.published_at DESC LIMIT ?`
      )
      .bind(lang, lang, limit)
      .all<PostSummary>();
    return results;
  } catch (error) {
    console.error("[blog] No se pudieron leer los artículos:", error);
    return [];
  }
}

export type PublishedPost = Post & {
  /** Idioma en que se muestra el texto. */
  lang: string;
  /** Idiomas en que está publicado (siempre incluye "es"). */
  languages: string[];
};

/** Un artículo publicado, en el idioma pedido si tiene traducción publicada. */
export async function getPublishedPost(slug: string, lang: string = "es"): Promise<PublishedPost | null> {
  const db = await getDb();
  const post = await db.prepare("SELECT * FROM posts WHERE slug = ? AND status = 'publicado'").bind(slug).first<Post>();
  if (!post) return null;
  let translations: (Pick<Post, "title" | "description" | "body" | "updated_at"> & { lang: string })[] = [];
  try {
    const { results } = await db
      .prepare("SELECT lang, title, description, body, updated_at FROM post_translations WHERE post_id = ? AND published = 1")
      .bind(post.id)
      .all<Pick<Post, "title" | "description" | "body" | "updated_at"> & { lang: string }>();
    translations = results;
  } catch {
    // Sin la tabla de traducciones: solo español.
  }
  const languages = ["es", ...translations.map((item) => item.lang)];
  const translation = lang === "es" ? undefined : translations.find((item) => item.lang === lang);
  if (!translation) return { ...post, lang: "es", languages };
  return {
    ...post,
    title: translation.title,
    description: translation.description,
    body: translation.body,
    updated_at: translation.updated_at > post.updated_at ? translation.updated_at : post.updated_at,
    lang,
    languages,
  };
}

/* ------------------------------------------------------------------ CRM */

export async function listPosts(): Promise<(PostSummary & Pick<Post, "status" | "keyword" | "source" | "linkedin_status">)[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT ${SUMMARY_COLUMNS}, status, keyword, source, linkedin_status FROM posts
       ORDER BY CASE status WHEN 'borrador' THEN 0 ELSE 1 END, COALESCE(published_at, updated_at) DESC`
    )
    .all<PostSummary & Pick<Post, "status" | "keyword" | "source" | "linkedin_status">>();
  return results;
}

export async function getPost(id: number): Promise<Post | null> {
  const db = await getDb();
  return db.prepare("SELECT * FROM posts WHERE id = ?").bind(id).first<Post>();
}

export async function countDraftPosts(): Promise<number> {
  try {
    const db = await getDb();
    const row = await db.prepare("SELECT COUNT(*) AS n FROM posts WHERE status = 'borrador'").first<{ n: number }>();
    return row?.n ?? 0;
  } catch {
    return 0;
  }
}

export type PostTranslation = {
  post_id: number;
  lang: "ca" | "en";
  title: string;
  description: string;
  body: string;
  published: number;
  updated_at: string;
};

/** Traducciones (catalán e inglés) de un artículo, para el CRM. */
export async function getPostTranslations(postId: number): Promise<PostTranslation[]> {
  try {
    const db = await getDb();
    const { results } = await db
      .prepare("SELECT post_id, lang, title, description, body, published, updated_at FROM post_translations WHERE post_id = ?")
      .bind(postId)
      .all<PostTranslation>();
    return results;
  } catch {
    return [];
  }
}
