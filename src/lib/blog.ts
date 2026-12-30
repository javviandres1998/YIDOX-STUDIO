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
};

export type PostSummary = Pick<Post, "id" | "slug" | "title" | "description" | "tone" | "published_at" | "updated_at"> & {
  words: number;
};

const SUMMARY_COLUMNS =
  "id, slug, title, description, tone, published_at, updated_at, (LENGTH(body) - LENGTH(REPLACE(body, ' ', '')) + 1) AS words";

/** Artículos publicados, del más reciente al más antiguo. Si la tabla no existe aún, lista vacía. */
export async function getPublishedPosts(limit = 50): Promise<PostSummary[]> {
  try {
    const db = await getDb();
    const { results } = await db
      .prepare(`SELECT ${SUMMARY_COLUMNS} FROM posts WHERE status = 'publicado' ORDER BY published_at DESC LIMIT ?`)
      .bind(limit)
      .all<PostSummary>();
    return results;
  } catch (error) {
    console.error("[blog] No se pudieron leer los artículos:", error);
    return [];
  }
}

export async function getPublishedPost(slug: string): Promise<Post | null> {
  const db = await getDb();
  return db.prepare("SELECT * FROM posts WHERE slug = ? AND status = 'publicado'").bind(slug).first<Post>();
}

/* ------------------------------------------------------------------ CRM */

export async function listPosts(): Promise<(PostSummary & Pick<Post, "status" | "keyword">)[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT ${SUMMARY_COLUMNS}, status, keyword FROM posts
       ORDER BY CASE status WHEN 'borrador' THEN 0 ELSE 1 END, COALESCE(published_at, updated_at) DESC`
    )
    .all<PostSummary & Pick<Post, "status" | "keyword">>();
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
