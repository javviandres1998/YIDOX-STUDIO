import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { chatRequestSchema, checkChatUsage, recordChatUsage, runAssistant } from "@/lib/assistant";
import { dailyVisitorId, requestIp, visitOrigin } from "@/lib/visit-origin";
import { todayInSpain } from "@/lib/seasons";
import { toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";

/** Asistente de la web: una pregunta y su respuesta. No se guarda la conversación. */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  const parsed = chatRequestSchema.safeParse(body);
  const lang = toLocale(parsed.success ? parsed.data.lang : (body as { lang?: string } | null)?.lang);
  const t = (await getContent(lang)).ui.chat;
  if (!parsed.success) return NextResponse.json({ error: t.error }, { status: 400 });
  const { messages } = parsed.data;
  if (messages[messages.length - 1].role !== "user" || messages[0].role !== "user") {
    return NextResponse.json({ error: t.error }, { status: 400 });
  }
  if (messages.reduce((sum, message) => sum + message.content.length, 0) > 15_000) {
    return NextResponse.json({ error: t.limit, limit: true }, { status: 429 });
  }

  const day = todayInSpain();
  const visitor = await dailyVisitorId(day, requestIp(request), request.headers.get("user-agent") ?? "");
  if (!(await checkChatUsage(day, visitor))) return NextResponse.json({ error: t.limit, limit: true }, { status: 429 });

  const { ctx } = await getCloudflareContext({ async: true });
  try {
    const result = await runAssistant(
      { ...parsed.data, lang },
      { origin: visitOrigin(request), waitUntil: (promise) => ctx.waitUntil(promise) }
    );
    ctx.waitUntil(recordChatUsage(day, visitor, result.usage).catch((error) => console.error("[api/chat] Error guardando el uso:", error)));
    if (!result.reply && !result.openBooking && !result.contact) return NextResponse.json({ error: t.error }, { status: 502 });
    return NextResponse.json({
      reply: result.reply,
      openBooking: result.openBooking ?? null,
      contact: result.contact ?? null,
    });
  } catch (error) {
    console.error("[api/chat] Error del asistente:", error);
    return NextResponse.json({ error: t.error }, { status: 502 });
  }
}
