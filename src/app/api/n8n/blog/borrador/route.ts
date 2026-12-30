import { NextResponse } from "next/server";
import { z } from "zod";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { revalidatePath } from "next/cache";
import { isN8nAuthorized } from "@/lib/n8n";
import { createDraftFromN8n } from "@/lib/blog-n8n";
import { notify } from "@/lib/push";

/**
 * Entrada privada para n8n: guarda el borrador semanal del blog (nunca lo publica).
 * Cabecera: Authorization: Bearer N8N_SECRET.
 */
const schema = z.object({
  topicId: z.coerce.number().int().positive(),
  title: z.string().trim().min(10).max(140),
  description: z.string().trim().max(300).default(""),
  keyword: z.string().trim().max(100).default(""),
  body: z.string().trim().min(300).max(100_000),
  /** Cifras del texto que no salen de los datos reales: se marcan en el CRM para revisarlas. */
  revisar: z.array(z.string().trim().max(80)).max(30).default([]),
});

export async function POST(request: Request) {
  if (!(await isN8nAuthorized(request))) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON no válido." }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos no válidos.", issues: parsed.error.issues.map((issue) => `${issue.path.join(".") || "datos"}: ${issue.message}`) }, { status: 400 });
  }

  const result = await createDraftFromN8n({ ...parsed.data, review: parsed.data.revisar });
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 404 });
  if (result.repeated) return NextResponse.json({ ok: true, postId: result.postId, status: "repetido" });

  revalidatePath("/crm/blog", "layout");
  const { ctx } = await getCloudflareContext({ async: true });
  ctx.waitUntil(
    notify({
      title: "Nuevo borrador del blog",
      body: parsed.data.revisar.length
        ? `${parsed.data.title}. Revisa estas cifras antes de publicar: ${parsed.data.revisar.slice(0, 4).join(", ")}.`
        : `${parsed.data.title}. Revísalo y publícalo cuando quieras.`,
      url: `/crm/blog/${result.postId}`,
      tag: `blog-${result.postId}`,
    }).catch((error) => console.error("[api/n8n/blog] Error enviando el aviso:", error))
  );
  return NextResponse.json({ ok: true, postId: result.postId, crm: `https://yidox-studio.cloud/crm/blog/${result.postId}`, status: "creado" }, { status: 201 });
}
