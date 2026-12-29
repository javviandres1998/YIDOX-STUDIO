import "server-only";
import { getDb } from "@/lib/db";
import { readSetting } from "@/lib/site-state";
import { siteConfig } from "@/lib/site-config";

export type Testimonial = {
  id: number;
  client_id: number | null;
  project_id: number | null;
  author: string;
  role: string | null;
  company: string | null;
  quote: string;
  rating: number;
  status: "pendiente" | "publicado" | "oculto";
  consent: number;
  source: "cliente" | "manual";
  position: number;
  created_at: string;
};

export type PublicTestimonial = Pick<Testimonial, "id" | "author" | "role" | "company" | "quote" | "rating">;

export type ReviewSettings = {
  /** Enlace de Google para escribir una reseña (Perfil de Empresa → Pedir reseñas). */
  googleReviewUrl: string;
};

export const DEFAULT_REVIEW_SETTINGS: ReviewSettings = { googleReviewUrl: "" };

export async function getReviewSettings(): Promise<ReviewSettings> {
  return { ...DEFAULT_REVIEW_SETTINGS, ...(await readSetting<Partial<ReviewSettings>>("reviews", DEFAULT_REVIEW_SETTINGS)) };
}

export function reviewLink(token: string) {
  return `${siteConfig.domain}/opinion/${token}`;
}

/** Crea un enlace personal para que el cliente deje su opinión. */
export async function createReviewRequest(clientId: number, projectId: number | null, via: string) {
  const db = await getDb();
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  const token = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  await db.prepare("INSERT INTO review_requests (token, client_id, project_id, sent_via) VALUES (?, ?, ?, ?)").bind(token, clientId, projectId, via).run();
  return token;
}

export type ReviewRequest = {
  id: number;
  token: string;
  client_id: number;
  project_id: number | null;
  answered_at: string | null;
  client_name: string;
  contact_name: string | null;
  project_name: string | null;
};

export async function getReviewRequest(token: string): Promise<ReviewRequest | null> {
  if (!/^[A-Za-z0-9_-]{20,40}$/.test(token)) return null;
  const db = await getDb();
  return db
    .prepare(
      `SELECT r.id, r.token, r.client_id, r.project_id, r.answered_at, c.name AS client_name, c.contact_name, p.name AS project_name
       FROM review_requests r JOIN clients c ON c.id = r.client_id LEFT JOIN projects p ON p.id = r.project_id
       WHERE r.token = ?`
    )
    .bind(token)
    .first<ReviewRequest>();
}

/** Última petición de opinión de un cliente (para mostrar su estado en la ficha y el proyecto). */
export async function getLastReviewRequest(clientId: number) {
  const db = await getDb();
  return db
    .prepare("SELECT token, sent_via, created_at, opened_at, answered_at FROM review_requests WHERE client_id = ? ORDER BY created_at DESC, id DESC LIMIT 1")
    .bind(clientId)
    .first<{ token: string; sent_via: string | null; created_at: string; opened_at: string | null; answered_at: string | null }>();
}

export async function listTestimonials(): Promise<Testimonial[]> {
  const db = await getDb();
  const { results } = await db
    .prepare("SELECT * FROM testimonials ORDER BY CASE status WHEN 'pendiente' THEN 0 WHEN 'publicado' THEN 1 ELSE 2 END, position, created_at DESC")
    .all<Testimonial>();
  return results;
}

/** Opiniones publicadas para la portada. Si la base de datos falla, la sección no sale. */
export async function getPublishedTestimonials(limit = 6): Promise<PublicTestimonial[]> {
  try {
    const db = await getDb();
    const { results } = await db
      .prepare("SELECT id, author, role, company, quote, rating FROM testimonials WHERE status = 'publicado' AND consent = 1 ORDER BY position, created_at DESC LIMIT ?")
      .bind(limit)
      .all<PublicTestimonial>();
    return results;
  } catch (error) {
    console.error("[opiniones] No se pudieron leer las opiniones:", error);
    return [];
  }
}
