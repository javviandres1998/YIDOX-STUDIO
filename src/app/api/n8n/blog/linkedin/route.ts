import { NextResponse } from "next/server";
import { z } from "zod";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { revalidatePath } from "next/cache";
import { isN8nAuthorized } from "@/lib/n8n";
import { saveLinkedinText } from "@/lib/blog-n8n";
import { notify } from "@/lib/push";

/**
 * Entrada privada para n8n: guarda el post de LinkedIn de un artículo publicado.
 * No publica nada en LinkedIn: Javier lo copia y lo publica él desde el CRM.
 */
const schema = z.object({
  postId: z.coerce.number().int().positive(),
  text: z.string().trim().min(80).max(3000),
  /** Idea para la foto o portada que acompaña al post. */
  photoIdea: z.string().trim().max(500).optional().or(z.literal("")),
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
  if (!(await saveLinkedinText(parsed.data.postId, parsed.data.text, parsed.data.photoIdea || null))) {
    return NextResponse.json({ error: "Ese artículo no existe." }, { status: 404 });
  }

  revalidatePath(`/crm/blog/${parsed.data.postId}`);
  const { ctx } = await getCloudflareContext({ async: true });
  ctx.waitUntil(
    notify({
      title: "Post de LinkedIn listo",
      body: parsed.data.text.slice(0, 120),
      url: `/crm/blog/${parsed.data.postId}#linkedin`,
      tag: `linkedin-${parsed.data.postId}`,
    }).catch((error) => console.error("[api/n8n/blog] Error enviando el aviso:", error))
  );
  return NextResponse.json({ ok: true });
}
