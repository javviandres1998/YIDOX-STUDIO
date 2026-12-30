import "server-only";
import { getDb, getEnv } from "@/lib/db";
import { BLOG_AUTHOR, BLOG_TONES, slugify } from "@/data/blog";
import { pricingPlans } from "@/data/pricing";
import { AUTOMATION_PRICE_FROM, servicePages } from "@/data/services";
import { sectors } from "@/data/sectors";
import { clientCases } from "@/data/cases";

const SITE = "https://yidox-studio.cloud";

export type BlogTopic = {
  id: number;
  title: string;
  keyword: string;
  sector: string | null;
  angle: string;
  status: "pendiente" | "usado";
  used_post_id: number | null;
  used_at: string | null;
  sort: number;
  created_at: string;
};

export const TOPIC_SECTORS = [
  { id: "general", label: "General" },
  ...sectors.map((sector) => ({ id: sector.slug, label: sector.name })),
];

export async function listTopics(): Promise<BlogTopic[]> {
  const db = await getDb();
  const { results } = await db
    .prepare("SELECT * FROM blog_topics ORDER BY CASE status WHEN 'pendiente' THEN 0 ELSE 1 END, sort, id")
    .all<BlogTopic>();
  return results;
}

export async function nextTopic(): Promise<BlogTopic | null> {
  const db = await getDb();
  return db.prepare("SELECT * FROM blog_topics WHERE status = 'pendiente' ORDER BY sort, id LIMIT 1").first<BlogTopic>();
}

export async function countPendingTopics(): Promise<number> {
  try {
    const db = await getDb();
    const row = await db.prepare("SELECT COUNT(*) AS n FROM blog_topics WHERE status = 'pendiente'").first<{ n: number }>();
    return row?.n ?? 0;
  } catch {
    return 0;
  }
}

/**
 * Datos reales que n8n le pasa a la IA para escribir el borrador.
 * La IA solo puede usar lo que hay aquí: nada de cifras ni clientes inventados.
 */
export async function buildBrief(topic: BlogTopic) {
  const db = await getDb();
  const { results: posts } = await db
    .prepare("SELECT slug, title, keyword FROM posts WHERE status = 'publicado' ORDER BY published_at DESC LIMIT 30")
    .all<{ slug: string; title: string; keyword: string | null }>();
  const sector = sectors.find((item) => item.slug === topic.sector);

  return {
    tema: { id: topic.id, titulo: topic.title, busqueda: topic.keyword, sector: sector?.name ?? "General", enfoque: topic.angle },
    empresa: {
      nombre: "Yidox Studio",
      ubicacion: "Martorell (Barcelona), trabaja con pymes de Barcelona y alrededores",
      autor: `${BLOG_AUTHOR.name}, ${BLOG_AUTHOR.role}`,
      web: SITE,
      contacto: `${SITE}/#contacto`,
      guia_gratis: `${SITE}/#guia`,
    },
    packs: pricingPlans.map((plan) => ({
      nombre: plan.name,
      desde: `${plan.priceFrom.toLocaleString("es-ES")} €`,
      cuota: `${plan.monthly} €/mes`,
      plazo: plan.delivery,
      incluye: plan.features,
    })),
    automatizacion_suelta_desde: `${AUTOMATION_PRICE_FROM} €`,
    precios_url: `${SITE}/#precios`,
    servicios: servicePages.map((page) => ({ nombre: page.name, url: `/servicios/${page.slug}`, resumen: page.description })),
    sectores: sectors.map((item) => ({ nombre: item.name, url: `/sectores/${item.slug}` })),
    sector_del_tema: sector
      ? {
          nombre: sector.name,
          url: `/sectores/${sector.slug}`,
          problemas: sector.pains.map((pain) => pain.title),
          soluciones: sector.solutions.map((solution) => solution.title),
        }
      : null,
    casos_reales: clientCases.map((item) => ({
      cliente: item.client,
      sector: item.sector,
      ubicacion: item.location,
      url: `/casos/${item.slug}`,
      resumen: item.summary,
      servicios: item.services,
      lo_que_se_hizo: item.outcome,
    })),
    articulos_publicados: posts.map((post) => ({ titulo: post.title, url: `/blog/${post.slug}`, busqueda: post.keyword })),
    reglas: [
      "Escribe en español de España, tuteando, claro y cercano, para dueños de pymes sin conocimientos técnicos.",
      "Entre 900 y 1400 palabras. Formato Markdown: apartados con ##, subapartados con ###, listas y alguna tabla si ayuda. No pongas el título como # al principio.",
      "Usa la búsqueda del tema de forma natural en el primer párrafo y en algún apartado ##.",
      "Solo puedes usar los precios, servicios y casos de este resumen. No escribas NINGÚN número, porcentaje, plazo o tamaño de empresa que no aparezca tal cual en este JSON (nada de «el 80 % de…», «empresas de 1 a 20 personas», «ahorra 10 horas»). Si quieres dar una idea de cantidad, dilo con palabras («muchas», «la mayoría de las semanas»).",
      "No atribuyas a los clientes de los casos problemas, opiniones ni resultados que no estén en su ficha. No inventes clientes, estudios ni testimonios.",
      "Enlaza con Markdown y direcciones relativas (por ejemplo [CRM a medida](/servicios/crm-a-medida)): 2 o 3 enlaces a servicios, sectores, casos o artículos publicados que encajen.",
      "Termina con un apartado ## que invite a pedir presupuesto en /#contacto o descargar la guía gratis en /#guia, sin agobiar.",
      "Nada de frases vacías de marketing ni de rayas largas (—).",
    ],
  };
}

function pickTone(index: number) {
  return BLOG_TONES[index % BLOG_TONES.length].id;
}

async function uniqueSlug(base: string) {
  const db = await getDb();
  const root = slugify(base).slice(0, 70) || `articulo-${Date.now().toString(36)}`;
  let slug = root;
  for (let i = 2; await db.prepare("SELECT 1 FROM posts WHERE slug = ?").bind(slug).first(); i++) slug = `${root}-${i}`;
  return slug;
}

/** Crea el borrador que manda n8n. Si el tema ya tiene borrador (reintento de n8n), devuelve ese. */
export async function createDraftFromN8n(input: { topicId: number; title: string; description: string; keyword: string; body: string; review: string[] }) {
  const db = await getDb();
  const topic = await db.prepare("SELECT * FROM blog_topics WHERE id = ?").bind(input.topicId).first<BlogTopic>();
  if (!topic) return { error: "Ese tema no existe." as const };
  if (topic.used_post_id) {
    const existing = await db.prepare("SELECT id FROM posts WHERE id = ?").bind(topic.used_post_id).first<{ id: number }>();
    if (existing) return { postId: existing.id, repeated: true };
  }
  const count = await db.prepare("SELECT COUNT(*) AS n FROM posts").first<{ n: number }>();
  const slug = await uniqueSlug(input.title);
  const result = await db
    .prepare(
      `INSERT INTO posts (slug, title, description, keyword, body, tone, status, source, topic_id, review_notes)
       VALUES (?, ?, ?, ?, ?, ?, 'borrador', 'n8n', ?, ?)`
    )
    .bind(slug, input.title, input.description, input.keyword || topic.keyword, input.body, pickTone(count?.n ?? 0), topic.id, input.review.length ? input.review.join(" · ") : null)
    .run();
  const postId = Number(result.meta.last_row_id);
  await db
    .prepare("UPDATE blog_topics SET status = 'usado', used_post_id = ?, used_at = datetime('now') WHERE id = ?")
    .bind(postId, topic.id)
    .run();
  return { postId, repeated: false };
}

export async function saveLinkedinText(postId: number, text: string, photoIdea: string | null) {
  const db = await getDb();
  const result = await db
    .prepare("UPDATE posts SET linkedin_text = ?, linkedin_photo = ?, linkedin_status = 'listo', linkedin_at = NULL WHERE id = ?")
    .bind(text, photoIdea, postId)
    .run();
  return result.meta.changes > 0;
}

/** Hechos reales sobre Javier que el post de LinkedIn puede contar en primera persona. */
const LINKEDIN_AUTHOR = {
  nombre: BLOG_AUTHOR.name,
  quien_soy: "Fundador de Yidox Studio, en Martorell (Barcelona). Diseño y programo yo mismo webs, CRM a medida y automatizaciones con IA y n8n para pymes de Barcelona y alrededores.",
  lo_que_he_construido_para_mi: [
    "La web de Yidox Studio, en español, catalán e inglés, con blog y una guía descargable",
    "Mi propio CRM a medida, donde llevo solicitudes, embudo de ventas, proyectos, cuotas y cobros, y me llegan avisos al móvil",
    "Automatizaciones con n8n: los correos de clientes nuevos entran solos en el CRM y cada lunes me llega un borrador para el blog",
  ],
};

export type PublishedEvent = {
  postId: number;
  title: string;
  description: string;
  keyword: string | null;
  slug: string;
  body: string;
};

/**
 * Turno de protagonistas de los posts de LinkedIn: Nodus Maker y SomTravelers se alternan,
 * entre medias un ejemplo de servicio, y Raquel Estilistas solo 1 de cada 7 para no quemar el caso.
 */
export const LINKEDIN_ROTATION = ["nodus-maker", "somtravelers", "servicio", "nodus-maker", "somtravelers", "servicio", "raquel-estilistas"] as const;

export function linkedinProjectLabel(id: string | null | undefined) {
  if (!id) return null;
  if (id === "servicio") return "Ejemplo de servicio";
  return clientCases.find((item) => item.slug === id)?.client ?? id;
}

/** Siguiente protagonista del turno. Al pedir otro post del mismo artículo, nunca repite el que tenía. */
async function nextLinkedinProject(postId: number): Promise<string> {
  const db = await getDb();
  const done = await db
    .prepare("SELECT COUNT(*) AS n FROM posts WHERE linkedin_project IS NOT NULL AND id != ?")
    .bind(postId)
    .first<{ n: number }>();
  const current = await db.prepare("SELECT linkedin_project FROM posts WHERE id = ?").bind(postId).first<{ linkedin_project: string | null }>();
  let index = (done?.n ?? 0) % LINKEDIN_ROTATION.length;
  if (LINKEDIN_ROTATION[index] === current?.linkedin_project) index = (index + 1) % LINKEDIN_ROTATION.length;
  return LINKEDIN_ROTATION[index];
}

function protagonist(project: string) {
  const item = clientCases.find((entry) => entry.slug === project);
  if (item) {
    return {
      tipo: "caso",
      proyecto: {
        cliente: item.client,
        sector: item.sector,
        ubicacion: item.location,
        que_construi: item.summary,
        servicios: item.services,
        el_reto: item.challenge,
        lo_que_cambio: item.outcome,
        url: `${SITE}/casos/${item.slug}`,
      },
    };
  }
  return {
    tipo: "ejemplo_servicio",
    servicios: servicePages.map((page) => ({
      nombre: page.name,
      que_es: page.description,
      incluye: page.includes.map((include) => include.title),
      para_quien: page.forWho,
      url: `${SITE}/servicios/${page.slug}`,
    })),
  };
}

/**
 * Avisa a n8n de que se ha publicado un artículo para que prepare el post de LinkedIn.
 * Elige el protagonista del post según el turno y lo guarda. Nunca lanza error.
 */
export async function sendPostPublishedToN8n(post: PublishedEvent): Promise<boolean> {
  const env = await getEnv();
  if (!env.N8N_BLOG_WEBHOOK_URL || !env.N8N_SECRET) return false;
  try {
    const project = await nextLinkedinProject(post.postId);
    const response = await fetch(env.N8N_BLOG_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.N8N_SECRET}` },
      body: JSON.stringify({
        evento: "articulo_publicado",
        postId: post.postId,
        titulo: post.title,
        descripcion: post.description,
        busqueda: post.keyword,
        // Marca invisible para saber en «Visitas» cuánta gente trae este post de LinkedIn.
        url: `${SITE}/blog/${post.slug}?utm_source=linkedin&utm_campaign=post-${post.postId}`,
        texto: post.body.slice(0, 6000),
        autor: LINKEDIN_AUTHOR,
        protagonista: protagonist(project),
        web: SITE,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error("[n8n] El webhook del blog respondió", response.status);
      return false;
    }
    const db = await getDb();
    await db.prepare("UPDATE posts SET linkedin_project = ? WHERE id = ?").bind(project, post.postId).run();
    return true;
  } catch (error) {
    console.error("[n8n] No se pudo avisar a n8n del artículo:", error);
    return false;
  }
}
