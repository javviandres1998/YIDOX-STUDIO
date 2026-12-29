import { getCurrentUser } from "@/lib/auth";
import { getDb, getEnv } from "@/lib/db";

/** Abre o descarga un archivo del CRM. Solo con la sesión iniciada. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new Response("No autorizado", { status: 401 });
  const { id } = await params;
  const db = await getDb();
  const file = await db
    .prepare("SELECT name, storage_key, content_type FROM files WHERE id = ?")
    .bind(Number(id))
    .first<{ name: string; storage_key: string; content_type: string | null }>();
  if (!file) return new Response("No encontrado", { status: 404 });
  const env = await getEnv();
  const object = await env.FILES.get(file.storage_key);
  if (!object) return new Response("No encontrado", { status: 404 });
  const download = new URL(request.url).searchParams.has("descargar");
  return new Response(object.body, {
    headers: {
      "content-type": file.content_type ?? "application/octet-stream",
      "content-disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
