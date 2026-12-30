import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getBookingSettings, getFreeSlots, spainToUtc } from "@/lib/bookings";
import { afterBooking, bookingSchema, createBooking } from "@/lib/booking-create";
import { checkRateLimit } from "@/lib/rate-limit";
import { saveOrigin, visitOrigin, requestIp } from "@/lib/visit-origin";
import { toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";

/** Huecos libres para reservar una llamada (hora de España). */
export async function GET() {
  try {
    const settings = await getBookingSettings();
    const days = await getFreeSlots(settings);
    return NextResponse.json(
      {
        enabled: settings.enabled,
        slotMinutes: settings.slotMinutes,
        // Cada hueco lleva también su instante exacto, para enseñar la hora local a quien no está en España.
        days: days.map((day) => ({ date: day.date, slots: day.slots.map((time) => ({ time, at: spainToUtc(day.date, time).toISOString() })) })),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[api/reservas] Error leyendo huecos:", error);
    return NextResponse.json({ error: "No disponible" }, { status: 500 });
  }
}

/** Reserva una llamada. */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  const parsed = bookingSchema.safeParse(body);
  const lang = toLocale(parsed.success ? parsed.data.lang : (body as { lang?: string } | null)?.lang);
  const t = (await getContent(lang)).ui;
  if (!parsed.success) {
    const phone = parsed.error.issues.some((issue) => issue.path[0] === "phone");
    return NextResponse.json({ error: phone ? t.booking.errorPhone : t.api.checkForm }, { status: 400 });
  }
  if (parsed.data.website) return NextResponse.json({ ok: true, when: "" });

  const rateLimit = await checkRateLimit(`reserva:${requestIp(request) || "unknown"}`);
  if (!rateLimit.allowed) return NextResponse.json({ error: t.api.tooMany }, { status: 429 });

  try {
    const result = await createBooking(parsed.data);
    if (!result.ok) {
      return NextResponse.json({ error: result.reason === "taken" ? t.booking.taken : t.booking.errorGeneric, reason: result.reason }, { status: 409 });
    }
    const { ctx } = await getCloudflareContext({ async: true });
    ctx.waitUntil(afterBooking(result.booking));
    if (result.booking.lead_id) {
      const leadId = result.booking.lead_id;
      ctx.waitUntil(visitOrigin(request).then((origin) => saveOrigin("leads", leadId, origin)));
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/reservas] Error guardando la reserva:", error);
    return NextResponse.json({ error: t.booking.errorGeneric }, { status: 500 });
  }
}
