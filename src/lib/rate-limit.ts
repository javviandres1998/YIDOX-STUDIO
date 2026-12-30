import { getCloudflareContext } from "@opennextjs/cloudflare";

type Bucket = { count: number; resetAt: number };

const WINDOW_MS = 10 * 60 * 1000; // 10 minutos
const MAX_REQUESTS = 5;
const MAX_TRACKED_IDENTIFIERS = 5000;

// Dos capas: una Map en memoria (por servidor, 5 envíos cada 10 min) y el
// limitador de Cloudflare FORM_LIMITER (compartido por los servidores de cada centro de datos,
// 3 envíos por minuto). Basta con que una de las dos diga que no.
const buckets = new Map<string, Bucket>();

function pruneExpired(now: number) {
  if (buckets.size < MAX_TRACKED_IDENTIFIERS) return;
  for (const [key, bucket] of buckets) {
    if (now > bucket.resetAt) buckets.delete(key);
  }
}

type Limiter = { limit(options: { key: string }): Promise<{ success: boolean }> };

/** Pregunta a un limitador de Cloudflare; si no está disponible (p. ej. en local), deja pasar. */
async function cloudflareAllows(binding: "FORM_LIMITER" | "TRACK_LIMITER", key: string) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const limiter = (env as unknown as Record<string, Limiter | undefined>)[binding];
    if (!limiter) return true;
    return (await limiter.limit({ key })).success;
  } catch (error) {
    console.error(`[rate-limit] ${binding} no disponible:`, error);
    return true;
  }
}

/** Límite de formularios públicos (contacto, guía, calculadora, test, reservas). */
export async function checkRateLimit(identifier: string): Promise<{ allowed: boolean; retryAfterSeconds?: number }> {
  const local = checkLocalRateLimit(identifier);
  if (!local.allowed) return local;
  if (!(await cloudflareAllows("FORM_LIMITER", identifier))) return { allowed: false, retryAfterSeconds: 60 };
  return local;
}

/** Límite generoso para los contadores de visitas y clics (evita inflar las estadísticas). */
export function checkTrackLimit(identifier: string) {
  return cloudflareAllows("TRACK_LIMITER", identifier);
}

function checkLocalRateLimit(identifier: string): {
  allowed: boolean;
  retryAfterSeconds?: number;
} {
  const now = Date.now();
  pruneExpired(now);

  const bucket = buckets.get(identifier);

  if (!bucket || now > bucket.resetAt) {
    buckets.set(identifier, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true };
  }

  if (bucket.count >= MAX_REQUESTS) {
    return { allowed: false, retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000) };
  }

  bucket.count += 1;
  return { allowed: true };
}
