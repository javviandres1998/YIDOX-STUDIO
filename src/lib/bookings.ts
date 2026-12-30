import "server-only";
import { getDb } from "@/lib/db";
import { readSetting, writeSetting } from "@/lib/site-state";
import { todayInSpain } from "@/lib/seasons";

type Db = D1Database;

/* ------------------------------------------------------------ Horario */

export type TimeRange = { start: string; end: string };
/** Días de la semana: 1 = lunes … 7 = domingo. */
export type WeekDay = "1" | "2" | "3" | "4" | "5" | "6" | "7";

export type BookingSettings = {
  enabled: boolean;
  /** Duración de cada llamada, en minutos. */
  slotMinutes: number;
  /** Antelación mínima para reservar, en horas. */
  noticeHours: number;
  /** Hasta cuántos días por delante se puede reservar. */
  daysAhead: number;
  week: Record<WeekDay, TimeRange[]>;
};

export const WEEK_DAYS: { id: WeekDay; label: string }[] = [
  { id: "1", label: "Lunes" },
  { id: "2", label: "Martes" },
  { id: "3", label: "Miércoles" },
  { id: "4", label: "Jueves" },
  { id: "5", label: "Viernes" },
  { id: "6", label: "Sábado" },
  { id: "7", label: "Domingo" },
];

const WORKDAY: TimeRange[] = [
  { start: "10:00", end: "14:00" },
  { start: "16:00", end: "19:00" },
];

export const DEFAULT_BOOKING_SETTINGS: BookingSettings = {
  enabled: true,
  slotMinutes: 30,
  noticeHours: 4,
  daysAhead: 21,
  week: { "1": WORKDAY, "2": WORKDAY, "3": WORKDAY, "4": WORKDAY, "5": WORKDAY, "6": [], "7": [] },
};

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
export const isTime = (value: unknown): value is string => typeof value === "string" && TIME.test(value);
export const isDate = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const toTime = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

function cleanRanges(value: unknown): TimeRange[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((range): range is TimeRange => isTime(range?.start) && isTime(range?.end) && toMinutes(range.start) < toMinutes(range.end))
    .sort((a, b) => toMinutes(a.start) - toMinutes(b.start))
    .slice(0, 4);
}

export function normalizeBookingSettings(raw: unknown): BookingSettings {
  const value = (raw && typeof raw === "object" ? raw : {}) as Partial<BookingSettings>;
  const clamp = (n: unknown, min: number, max: number, fallback: number) =>
    typeof n === "number" && Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
  const week = {} as Record<WeekDay, TimeRange[]>;
  for (const day of WEEK_DAYS) week[day.id] = value.week ? cleanRanges(value.week[day.id]) : DEFAULT_BOOKING_SETTINGS.week[day.id];
  return {
    enabled: value.enabled !== false,
    slotMinutes: [15, 20, 30, 45, 60].includes(value.slotMinutes as number) ? (value.slotMinutes as number) : 30,
    noticeHours: clamp(value.noticeHours, 0, 72, DEFAULT_BOOKING_SETTINGS.noticeHours),
    daysAhead: clamp(value.daysAhead, 3, 60, DEFAULT_BOOKING_SETTINGS.daysAhead),
    week,
  };
}

export async function getBookingSettings() {
  return normalizeBookingSettings(await readSetting<unknown>("booking", DEFAULT_BOOKING_SETTINGS));
}

export async function saveBookingSettings(settings: BookingSettings) {
  await writeSetting("booking", normalizeBookingSettings(settings));
}

/* ------------------------------------------------------------ Fechas en hora de España */

function addDays(date: string, days: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function weekDay(date: string): WeekDay {
  const day = new Date(`${date}T12:00:00Z`).getUTCDay();
  return String(day === 0 ? 7 : day) as WeekDay;
}

/** «YYYY-MM-DD HH:MM» en hora de España para un instante. */
function spainStamp(at: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")}`;
}

/** Instante (UTC) de una fecha y hora de España, con el horario de verano en cuenta. */
export function spainToUtc(date: string, time: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const guess = Date.UTC(y, m - 1, d, Number(time.slice(0, 2)), Number(time.slice(3, 5)));
  let utc = guess;
  for (let i = 0; i < 2; i++) {
    const shown = spainStamp(new Date(utc));
    const shownUtc = Date.UTC(
      Number(shown.slice(0, 4)),
      Number(shown.slice(5, 7)) - 1,
      Number(shown.slice(8, 10)),
      Number(shown.slice(11, 13)),
      Number(shown.slice(14, 16))
    );
    utc -= shownUtc - guess;
  }
  return new Date(utc);
}

/* ------------------------------------------------------------ Huecos libres */

export type DaySlots = { date: string; slots: string[] };

type Busy = { date: string; start_time: string | null; end_time: string | null };

/** Huecos libres desde ahora (con la antelación mínima) hasta `daysAhead` días. */
export async function getFreeSlots(settings?: BookingSettings, db?: Db): Promise<DaySlots[]> {
  const config = settings ?? (await getBookingSettings());
  if (!config.enabled) return [];
  const database = db ?? (await getDb());
  const today = todayInSpain();
  const last = addDays(today, config.daysAhead);
  const [{ results: booked }, { results: blocks }] = await Promise.all([
    database
      .prepare("SELECT date, start_time, end_time FROM bookings WHERE status = 'confirmada' AND date BETWEEN ? AND ?")
      .bind(today, last)
      .all<Busy>(),
    database.prepare("SELECT date, start_time, end_time FROM booking_blocks WHERE date BETWEEN ? AND ?").bind(today, last).all<Busy>(),
  ]);
  const busy = [...booked, ...blocks];
  const earliest = spainStamp(new Date(Date.now() + config.noticeHours * 3600_000));

  const days: DaySlots[] = [];
  for (let offset = 0; offset <= config.daysAhead; offset++) {
    const date = addDays(today, offset);
    const dayBusy = busy.filter((item) => item.date === date);
    if (dayBusy.some((item) => !item.start_time)) continue; // día bloqueado entero
    const slots: string[] = [];
    for (const range of config.week[weekDay(date)]) {
      for (let start = toMinutes(range.start); start + config.slotMinutes <= toMinutes(range.end); start += config.slotMinutes) {
        const end = start + config.slotMinutes;
        if (`${date} ${toTime(start)}` < earliest) continue;
        const overlaps = dayBusy.some(
          (item) => item.start_time && item.end_time && start < toMinutes(item.end_time) && toMinutes(item.start_time) < end
        );
        if (!overlaps) slots.push(toTime(start));
      }
    }
    if (slots.length) days.push({ date, slots });
  }
  return days;
}

export async function isSlotFree(date: string, start: string, settings?: BookingSettings, db?: Db) {
  const days = await getFreeSlots(settings, db);
  return days.some((day) => day.date === date && day.slots.includes(start));
}

export function slotEnd(start: string, settings: BookingSettings) {
  return toTime(toMinutes(start) + settings.slotMinutes);
}

/* ------------------------------------------------------------ Reservas */

export type Booking = {
  id: number;
  date: string;
  start_time: string;
  end_time: string;
  name: string;
  email: string;
  phone: string;
  company: string | null;
  topic: string | null;
  lang: string;
  via: string;
  status: "confirmada" | "cancelada" | "hecha";
  client_id: number | null;
  lead_id: number | null;
  created_at: string;
};

export async function listBookings(scope: "proximas" | "pasadas"): Promise<Booking[]> {
  const db = await getDb();
  const today = todayInSpain();
  const sql =
    scope === "proximas"
      ? "SELECT * FROM bookings WHERE status = 'confirmada' AND date >= ? ORDER BY date, start_time LIMIT 100"
      : "SELECT * FROM bookings WHERE date < ? OR status <> 'confirmada' ORDER BY date DESC, start_time DESC LIMIT 30";
  const { results } = await db.prepare(sql).bind(today).all<Booking>();
  return results;
}

export async function countBookingsToday(db: Db) {
  const row = await db
    .prepare("SELECT COUNT(*) AS total FROM bookings WHERE status = 'confirmada' AND date = ?")
    .bind(todayInSpain())
    .first<{ total: number }>();
  return row?.total ?? 0;
}

export type BookingBlock = { id: number; date: string; start_time: string | null; end_time: string | null; note: string | null };

export async function listBlocks(): Promise<BookingBlock[]> {
  const db = await getDb();
  const { results } = await db
    .prepare("SELECT id, date, start_time, end_time, note FROM booking_blocks WHERE date >= ? ORDER BY date, start_time")
    .bind(todayInSpain())
    .all<BookingBlock>();
  return results;
}

/* ------------------------------------------------------------ Calendario (.ics) */

const icsDate = (at: Date) => at.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsText = (value: string) => value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

export function bookingIcs(booking: Pick<Booking, "id" | "date" | "start_time" | "end_time">, summary: string, description: string) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Yidox Studio//Reservas//ES",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:reserva-${booking.id}@yidox-studio.cloud`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(spainToUtc(booking.date, booking.start_time))}`,
    `DTEND:${icsDate(spainToUtc(booking.date, booking.end_time))}`,
    `SUMMARY:${icsText(summary)}`,
    `DESCRIPTION:${icsText(description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

/** «jueves 8 de enero» / «dijous 8 de gener» / «Thursday, January 8». */
export function formatBookingDate(date: string, lang: string) {
  const locale = lang === "en" ? "en-GB" : lang === "ca" ? "ca-ES" : "es-ES";
  return new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${date}T12:00:00Z`)
  );
}
