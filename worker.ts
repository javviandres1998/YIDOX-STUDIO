/**
 * Entrada del worker de Cloudflare: la de OpenNext (la web y el CRM) más un cron diario.
 * El cron llama a /crm/cron del propio worker, que genera las cuotas del mes y envía el
 * resumen del día (cobros vencidos, renovaciones, proyectos con retraso) al móvil.
 */
// eslint-disable-next-line @typescript-eslint/ban-ts-comment -- el archivo solo existe tras el build
// @ts-ignore: lo genera `opennextjs-cloudflare build`
import { default as handler } from "./.open-next/worker.js";

const PUBLIC_HOSTS = new Set(["yidox-studio.cloud", "www.yidox-studio.cloud"]);

export default {
  fetch(request: Request, env: CloudflareEnv, ctx: ExecutionContext) {
    // Quien entra por http:// pasa siempre a https:// (la conexión segura).
    const url = new URL(request.url);
    if (url.protocol === "http:" && PUBLIC_HOSTS.has(url.hostname)) {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }
    return handler.fetch(request, env, ctx);
  },
  async scheduled(_event: ScheduledController, env: CloudflareEnv, ctx: ExecutionContext) {
    if (!env.WORKER_SELF_REFERENCE) throw new Error("Falta el binding WORKER_SELF_REFERENCE.");
    ctx.waitUntil(
      env.WORKER_SELF_REFERENCE.fetch("https://yidox-studio.cloud/crm/cron", {
        method: "POST",
        headers: { authorization: `Bearer ${env.CRON_SECRET}` },
      }).then(async (response) => console.log("[cron]", response.status, await response.text()))
    );
  },
} satisfies ExportedHandler<CloudflareEnv>;

// eslint-disable-next-line @typescript-eslint/ban-ts-comment -- el archivo solo existe tras el build
// @ts-ignore: lo genera `opennextjs-cloudflare build`
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";
