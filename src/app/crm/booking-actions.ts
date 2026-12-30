"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { logActivity } from "@/lib/sales-db";
import { WEEK_DAYS, formatBookingDate, getBookingSettings, isDate, isTime, saveBookingSettings, type TimeRange, type WeekDay } from "@/lib/bookings";

export type BookingFormState = { ok?: string; error?: string } | null;

function refresh() {
  revalidatePath("/crm/llamadas");
  revalidatePath("/crm");
}

/** Guarda el horario semanal: por cada día, mañana y tarde (vacías = no hay llamadas). */
export async function saveBookingHoursAction(_prev: BookingFormState, formData: FormData): Promise<BookingFormState> {
  await requireUser();
  const current = await getBookingSettings();
  const week = {} as Record<WeekDay, TimeRange[]>;
  for (const day of WEEK_DAYS) {
    const ranges: TimeRange[] = [];
    for (const part of ["a", "b"]) {
      const start = String(formData.get(`${day.id}-${part}-start`) ?? "");
      const end = String(formData.get(`${day.id}-${part}-end`) ?? "");
      if (!start && !end) continue;
      if (!isTime(start) || !isTime(end) || start >= end) {
        return { error: `Revisa el horario del ${day.label.toLowerCase()}: la hora de fin tiene que ser posterior a la de inicio.` };
      }
      ranges.push({ start, end });
    }
    if (ranges.length === 2 && ranges[0].end > ranges[1].start && ranges[1].end > ranges[0].start) {
      return { error: `El ${day.label.toLowerCase()} tiene la mañana y la tarde solapadas.` };
    }
    week[day.id] = ranges;
  }
  await saveBookingSettings({
    enabled: formData.get("enabled") === "on",
    slotMinutes: Number(formData.get("slotMinutes")) || current.slotMinutes,
    noticeHours: Number(formData.get("noticeHours")),
    daysAhead: Number(formData.get("daysAhead")) || current.daysAhead,
    week,
  });
  refresh();
  revalidatePath("/reservar");
  return { ok: "Horario guardado. La web ya enseña los huecos nuevos." };
}

/** Bloquea un día entero o unas horas (vacaciones, médico, otra reunión…). */
export async function addBookingBlockAction(_prev: BookingFormState, formData: FormData): Promise<BookingFormState> {
  await requireUser();
  const date = String(formData.get("date") ?? "");
  const allDay = formData.get("allDay") === "on";
  const start = String(formData.get("start") ?? "");
  const end = String(formData.get("end") ?? "");
  const note = String(formData.get("note") ?? "").trim().slice(0, 200);
  if (!isDate(date)) return { error: "Elige el día que quieres bloquear." };
  if (!allDay && (!isTime(start) || !isTime(end) || start >= end)) {
    return { error: "Pon la hora de inicio y de fin, o marca «Todo el día»." };
  }
  const db = await getDb();
  await db
    .prepare("INSERT INTO booking_blocks (date, start_time, end_time, note) VALUES (?, ?, ?, ?)")
    .bind(date, allDay ? null : start, allDay ? null : end, note || null)
    .run();
  refresh();
  return { ok: `Bloqueado el ${formatBookingDate(date, "es")}${allDay ? " (todo el día)" : ` de ${start} a ${end}`}.` };
}

export async function deleteBookingBlockAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  await db.prepare("DELETE FROM booking_blocks WHERE id = ?").bind(Number(formData.get("id"))).run();
  refresh();
}

/** Cancela o marca como hecha una llamada. Al cancelar, el hueco vuelve a quedar libre. */
export async function updateBookingStatusAction(formData: FormData) {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status"));
  if (status !== "cancelada" && status !== "hecha") return;
  const db = await getDb();
  const booking = await db
    .prepare("SELECT client_id, lead_id, date, start_time FROM bookings WHERE id = ? AND status = 'confirmada'")
    .bind(id)
    .first<{ client_id: number | null; lead_id: number | null; date: string; start_time: string }>();
  if (!booking) return;
  await db
    .prepare(`UPDATE bookings SET status = ?, cancelled_at = CASE WHEN ? = 'cancelada' THEN datetime('now') ELSE cancelled_at END WHERE id = ?`)
    .bind(status, status, id)
    .run();
  if (booking.client_id) {
    const when = `${formatBookingDate(booking.date, "es")} a las ${booking.start_time}`;
    await logActivity(
      db,
      booking.client_id,
      booking.lead_id,
      "sistema",
      status === "cancelada" ? `Llamada del ${when} cancelada` : `Llamada del ${when} hecha`,
      user.email
    );
  }
  refresh();
  if (booking.lead_id) revalidatePath(`/crm/embudo/${booking.lead_id}`);
}
