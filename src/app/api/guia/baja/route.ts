import { unsubscribe } from "@/lib/downloads";

/** Baja de los emails de novedades (formulario de /guia/baja). */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const token = String(form?.get("t") ?? "");
  const ok = token.length > 0 && token.length <= 64 ? await unsubscribe(token) : false;
  const url = new URL(`/guia/baja?${ok ? "hecho=1" : "error=1"}`, request.url);
  return Response.redirect(url, 303);
}
