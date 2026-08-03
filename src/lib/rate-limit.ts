type Bucket = { count: number; resetAt: number };

const WINDOW_MS = 10 * 60 * 1000; // 10 minutos
const MAX_REQUESTS = 5;
const MAX_TRACKED_IDENTIFIERS = 5000;

// Nota: al ser una Map en memoria del proceso, este límite es "básico" y por
// instancia — en Vercel (serverless) cada instancia fría tiene su propio
// contador. Para un límite estricto y consistente entre instancias, sustituir
// por un store compartido (p.ej. Upstash Redis) cuando el tráfico lo justifique.
const buckets = new Map<string, Bucket>();

function pruneExpired(now: number) {
  if (buckets.size < MAX_TRACKED_IDENTIFIERS) return;
  for (const [key, bucket] of buckets) {
    if (now > bucket.resetAt) buckets.delete(key);
  }
}

export function checkRateLimit(identifier: string): {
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
