import "server-only";
import { Resend } from "resend";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { createOpportunity, findOrCreateClient, logActivity } from "@/lib/sales-db";
import { notify } from "@/lib/push";
import { siteConfig } from "@/lib/site-config";
import { sendNewLeadToN8n } from "@/lib/n8n";
import { bookingIcs, formatBookingDate, getBookingSettings, isDate, isSlotFree, isTime, slotEnd, type Booking } from "@/lib/bookings";
import { fmt, toLocale, type Locale } from "@/i18n/config";
import { getContent } from "@/i18n/content";

export const bookingSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(200),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((value) => value.replace(/\D/g, "").length >= 9, "phone"),
  company: z.string().trim().max(150).optional().or(z.literal("")),
  topic: z.string().trim().max(1000).optional().or(z.literal("")),
  date: z.string().refine(isDate),
  start: z.string().refine(isTime),
  lang: z.enum(["es", "ca", "en"]).optional(),
  via: z.enum(["web", "chat"]).optional(),
  /** Honeypot: si llega relleno, se responde bien pero no se guarda nada. */
  website: z.string().max(500).optional().or(z.literal("")),
});

export type BookingInput = z.infer<typeof bookingSchema>;

export type BookingResult = { ok: true; booking: Booking } | { ok: false; reason: "taken" | "closed" };

/**
 * Guarda la reserva y la lleva al embudo: si el cliente ya tenía una oportunidad abierta reciente,
 * la pasa a «Reunión»; si no, crea una nueva ya en «Reunión». Devuelve la reserva o por qué no se pudo.
 * Los avisos (móvil, correos, n8n) se lanzan aparte con `afterBooking`.
 */
export async function createBooking(input: BookingInput): Promise<BookingResult> {
  const db = await getDb();
  const settings = await getBookingSettings();
  if (!settings.enabled) return { ok: false, reason: "closed" };
  if (!(await isSlotFree(input.date, input.start, settings, db))) return { ok: false, reason: "taken" };

  const lang: Locale = toLocale(input.lang);
  const end = slotEnd(input.start, settings);
  const clientId = await findOrCreateClient(db, { name: input.name, company: input.company || null, email: input.email, phone: input.phone });

  let inserted: Booking | null = null;
  try {
    inserted = await db
      .prepare(
        `INSERT INTO bookings (date, start_time, end_time, name, email, phone, company, topic, lang, via, client_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`
      )
      .bind(input.date, input.start, end, input.name, input.email, input.phone, input.company || null, input.topic || null, lang, input.via ?? "web", clientId)
      .first<Booking>();
  } catch (error) {
    // El índice único salta si otra persona ha reservado el mismo hueco a la vez.
    if (String(error).includes("UNIQUE")) return { ok: false, reason: "taken" };
    throw error;
  }
  if (!inserted) throw new Error("No se ha guardado la reserva.");

  const when = `${formatBookingDate(input.date, "es")} a las ${input.start}`;
  const open = await db
    .prepare(
      `SELECT id FROM leads WHERE client_id = ? AND status IN ('nuevo', 'contactado') AND created_at >= datetime('now', '-30 days')
       ORDER BY created_at DESC LIMIT 1`
    )
    .bind(clientId)
    .first<{ id: number }>();

  let leadId: number;
  if (open) {
    leadId = open.id;
    await db
      .prepare("UPDATE leads SET status = 'reunion', stage_changed_at = datetime('now'), updated_at = datetime('now') WHERE id = ?")
      .bind(leadId)
      .run();
  } else {
    leadId = await createOpportunity(db, {
      clientId,
      title: "Llamada reservada",
      message: input.topic || null,
      source: input.via === "chat" ? "chat" : "reserva",
      lang,
    });
    await db
      .prepare("UPDATE leads SET status = 'reunion', stage_changed_at = datetime('now'), updated_at = datetime('now') WHERE id = ?")
      .bind(leadId)
      .run();
  }
  await logActivity(
    db,
    clientId,
    leadId,
    "sistema",
    `Llamada reservada para el ${when} (te llama al ${input.phone})${input.topic ? `. Quiere hablar de: ${input.topic}` : ""}`
  );
  await db.prepare("UPDATE bookings SET lead_id = ? WHERE id = ?").bind(leadId, inserted.id).run();
  return { ok: true, booking: { ...inserted, lead_id: leadId } };
}

/** Avisos tras una reserva: al móvil, correo para ti, confirmación con calendario para el cliente y n8n. */
export async function afterBooking(booking: Booking) {
  const tasks: Promise<unknown>[] = [];
  const when = `${formatBookingDate(booking.date, "es")} a las ${booking.start_time}`;
  tasks.push(
    notify({
      title: `Llamada reservada: ${booking.company || booking.name}`,
      body: `${when} · ${booking.phone}${booking.topic ? ` · ${booking.topic.slice(0, 100)}` : ""}`,
      url: booking.lead_id ? `/crm/embudo/${booking.lead_id}` : "/crm/llamadas",
      tag: `reserva-${booking.id}`,
    })
  );
  tasks.push(sendBookingEmails(booking));
  if (booking.lead_id) {
    tasks.push(
      sendNewLeadToN8n({
        leadId: booking.lead_id,
        nombre: booking.name,
        email: booking.email,
        telefono: booking.phone,
        empresa: booking.company,
        interes: null,
        mensaje: `Llamada reservada para el ${when}. ${booking.topic ?? ""}`.trim(),
        origen: booking.via === "chat" ? "chat" : "reserva",
      })
    );
  }
  const results = await Promise.allSettled(tasks);
  for (const result of results) {
    if (result.status === "rejected") console.error("[reservas] Error en un aviso:", result.reason);
  }
}

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL ?? "Yidox Studio <onboarding@resend.dev>";

function toBase64(text: string) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

async function sendBookingEmails(booking: Booking) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`\n[Reservas] (sin RESEND_API_KEY) Llamada ${booking.date} ${booking.start_time} con ${booking.email}\n`);
      return;
    }
    throw new Error("RESEND_API_KEY no está configurada.");
  }
  const lang = toLocale(booking.lang);
  const t = (await getContent(lang)).ui.booking;
  const when = `${formatBookingDate(booking.date, lang)}, ${booking.start_time}`;
  const firstName = booking.name.trim().split(/\s+/)[0] || booking.name;
  const address = FROM_EMAIL.match(/<([^>]+)>/)?.[1] ?? FROM_EMAIL;
  const resend = new Resend(apiKey);

  const ics = bookingIcs(booking, t.icsSummary, fmt(t.icsDescription, { phone: booking.phone }));
  const clientText = [
    fmt(t.emailHello, { name: firstName }),
    "",
    fmt(t.emailBody, { when, phone: booking.phone }),
    ...(booking.topic ? ["", t.emailTopic, booking.topic] : []),
    "",
    t.emailCalendar,
    fmt(t.emailChange, { whatsapp: siteConfig.contact.phone }),
    "",
    t.emailBye,
  ].join("\n");

  const { error: clientError } = await resend.emails.send({
    from: `Javier de Yidox Studio <${address}>`,
    to: booking.email,
    replyTo: siteConfig.contact.email,
    subject: fmt(t.emailSubject, { when }),
    text: clientText,
    attachments: [{ filename: "llamada-yidox-studio.ics", content: toBase64(ics), contentType: "text/calendar" }],
  });
  if (clientError) console.error("[reservas] Resend rechazó la confirmación:", clientError.message);

  const { error: ownError } = await resend.emails.send({
    from: FROM_EMAIL,
    to: process.env.CONTACT_TO_EMAIL ?? siteConfig.contact.email,
    replyTo: booking.email,
    subject: `Llamada reservada: ${booking.company || booking.name} · ${formatBookingDate(booking.date, "es")} ${booking.start_time}`,
    text: [
      `Nombre: ${booking.name}`,
      `Empresa: ${booking.company || "No especificada"}`,
      `Email: ${booking.email}`,
      `Teléfono: ${booking.phone}`,
      `Cuándo: ${formatBookingDate(booking.date, "es")} a las ${booking.start_time} (hasta las ${booking.end_time})`,
      `Reservada desde: ${booking.via === "chat" ? "el asistente de la web" : "la web"}${booking.lang !== "es" ? ` · idioma ${booking.lang.toUpperCase()}` : ""}`,
      "",
      "Quiere hablar de:",
      booking.topic || "(no lo ha dicho)",
    ].join("\n"),
    attachments: [{ filename: "llamada.ics", content: toBase64(bookingIcs(booking, `Llamar a ${booking.company || booking.name} (${booking.phone})`, booking.topic ?? "")), contentType: "text/calendar" }],
  });
  if (ownError) console.error("[reservas] Resend rechazó tu aviso:", ownError.message);
}
