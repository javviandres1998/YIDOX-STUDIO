import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** Base de datos D1 del CRM. En local la sirve wrangler desde `.wrangler/state`. */
export async function getDb(): Promise<D1Database> {
  const { env } = await getCloudflareContext({ async: true });
  return env.DB;
}

/** Variables de entorno y secretos de Cloudflare (también disponibles en process.env). */
export async function getEnv(): Promise<CloudflareEnv> {
  const { env } = await getCloudflareContext({ async: true });
  return env;
}
