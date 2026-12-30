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
    // http:// y www. van en un solo salto a https://yidox-studio.cloud (la dirección buena).
    const url = new URL(request.url);
    if (PUBLIC_HOSTS.has(url.hostname) && (url.protocol === "http:" || url.hostname.startsWith("www."))) {
      url.protocol = "https:";
      url.hostname = "yidox-studio.cloud";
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
