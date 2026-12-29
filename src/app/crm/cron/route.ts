import { getEnv } from "@/lib/db";
import { runDailyTasks } from "@/lib/daily";

/** Lo llama el cron diario de Cloudflare (worker.ts). Protegido con CRON_SECRET. */
export async function POST(request: Request) {
  const env = await getEnv();
  const expected = env.CRON_SECRET ? `Bearer ${env.CRON_SECRET}` : null;
  const given = request.headers.get("authorization") ?? "";
  const a = new TextEncoder().encode(given);
  const b = new TextEncoder().encode(expected ?? "");
  let diff = expected === null || a.length !== b.length ? 1 : 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) diff |= a[i] ^ b[i];
  if (diff !== 0) return Response.json({ error: "No autorizado." }, { status: 401 });

  const result = await runDailyTasks();
  return Response.json({ ok: true, ...result });
}
