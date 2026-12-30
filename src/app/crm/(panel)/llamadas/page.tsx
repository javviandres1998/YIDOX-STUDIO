import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { formatBookingDate, getBookingSettings, getFreeSlots, listBlocks, listBookings, type Booking } from "@/lib/bookings";
import { deleteBookingBlockAction, updateBookingStatusAction } from "@/app/crm/booking-actions";
import { BookingBlockForm, BookingHoursForm } from "@/components/crm/BookingForms";
import { ConfirmButton } from "@/components/crm/ConfirmButton";
import { EmptyState, PageHeader, Panel, Pill, StatCard } from "@/components/crm/ui";
import { todayInSpain } from "@/lib/seasons";

export const metadata = { title: "Llamadas" };

const STATUS_PILL: Record<Booking["status"], { label: string; className: string }> = {
  confirmada: { label: "Confirmada", className: "bg-sky-500/10 text-crm-link ring-sky-500/25" },
  hecha: { label: "Hecha", className: "bg-emerald-500/10 text-crm-positive ring-emerald-500/25" },
  cancelada: { label: "Cancelada", className: "bg-crm-sunken text-crm-muted ring-crm-line" },
};

/** Fecha (YYYY-MM-DD) una semana después. */
function weekEnd(date: string) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 7);
  return d.toISOString().slice(0, 10);
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function BookingRow({ booking, actions }: { booking: Booking; actions: boolean }) {
  const pill = STATUS_PILL[booking.status];
  return (
    <li className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center">
      <div className="w-full flex-none sm:w-44">
        <p className="font-medium">{capital(formatBookingDate(booking.date, "es"))}</p>
        <p className="text-sm tabular-nums text-crm-muted">
          {booking.start_time} – {booking.end_time}
        </p>
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-medium">
          {booking.name}
          {booking.company && <span className="font-normal text-crm-muted"> · {booking.company}</span>}
        </p>
        <p className="text-sm text-crm-muted">
          <a href={`tel:${booking.phone.replace(/\s/g, "")}`} className="font-medium text-crm-link">
            {booking.phone}
          </a>
          {" · "}
          <a href={`mailto:${booking.email}`} className="hover:text-crm-link">
            {booking.email}
          </a>
        </p>
        {booking.topic && <p className="mt-1 line-clamp-2 text-sm">{booking.topic}</p>}
        <div className="mt-2 flex flex-wrap gap-2">
          <Pill label={pill.label} className={pill.className} />
          {booking.via === "chat" && <Pill label="Desde el asistente" className="bg-brand-indigo/10 text-crm-link ring-brand-indigo/25" />}
          {booking.lang !== "es" && <Pill label={booking.lang === "en" ? "En inglés" : "En catalán"} className="bg-sky-500/10 text-crm-link ring-sky-500/25" />}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {booking.lead_id && (
          <Link href={`/crm/embudo/${booking.lead_id}`} className="crm-btn">
            Ver en el embudo
          </Link>
        )}
        {actions && booking.status === "confirmada" && (
          <>
            <form action={updateBookingStatusAction}>
              <input type="hidden" name="id" value={booking.id} />
              <input type="hidden" name="status" value="hecha" />
              <button className="crm-btn">Hecha</button>
            </form>
            <form>
              <input type="hidden" name="id" value={booking.id} />
              <input type="hidden" name="status" value="cancelada" />
              <ConfirmButton message={`¿Cancelar la llamada con ${booking.name}? El hueco vuelve a quedar libre. Avísale tú por teléfono o email.`} formAction={updateBookingStatusAction}>
                Cancelar
              </ConfirmButton>
            </form>
          </>
        )}
      </div>
    </li>
  );
}

export default async function LlamadasPage() {
  await requireUser();
  const today = todayInSpain();
  const settings = await getBookingSettings();
  const [upcoming, past, blocks, free] = await Promise.all([listBookings("proximas"), listBookings("pasadas"), listBlocks(), getFreeSlots(settings)]);
  const todayCount = upcoming.filter((booking) => booking.date === today).length;
  const freeThisWeek = free.filter((day) => day.date <= weekEnd(today)).reduce((sum, day) => sum + day.slots.length, 0);

  return (
    <>
      <PageHeader
        eyebrow="Ventas"
        title="Llamadas"
        description="Llamadas reservadas desde la web. Tú marcas tus horas libres; la web solo enseña los huecos que quedan. Cada reserva entra en el embudo como «Reunión» y te avisa al móvil."
        actions={
          <Link href="/reservar" target="_blank" className="crm-btn">
            Ver la página de reservas
          </Link>
        }
      />

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4 [&>*]:min-w-0">
        <StatCard label="Hoy" value={String(todayCount)} note={todayCount === 1 ? "llamada" : "llamadas"} />
        <StatCard label="Próximas" value={String(upcoming.length)} note="reservadas" />
        <StatCard label="Huecos libres" value={String(freeThisWeek)} note="en los próximos 7 días" />
        <StatCard label="Reservas" value={settings.enabled ? "Abiertas" : "Cerradas"} note={settings.enabled ? "la web acepta reservas" : "la web no enseña huecos"} />
      </div>

      <Panel title="Próximas llamadas" flush className="mb-8">
        {upcoming.length === 0 ? (
          <div className="p-6">
            <EmptyState>No hay llamadas reservadas. Comparte el enlace yidox-studio.cloud/reservar o deja que el asistente de la web las proponga.</EmptyState>
          </div>
        ) : (
          <ul className="divide-y divide-crm-line">
            {upcoming.map((booking) => (
              <BookingRow key={booking.id} booking={booking} actions />
            ))}
          </ul>
        )}
      </Panel>

      <div className="mb-8 grid gap-8 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Tu horario">
          <BookingHoursForm settings={settings} />
        </Panel>
        <Panel title="Bloquear días u horas">
          <p className="mb-4 text-sm text-crm-muted">
            El sistema no ve tu Google Calendar: si tienes algo fuera de aquí (vacaciones, festivos, otra cita), bloquéalo para que nadie reserve ese rato.
          </p>
          <BookingBlockForm today={today} />
          {blocks.length > 0 && (
            <ul className="mt-6 divide-y divide-crm-line rounded-xl ring-1 ring-crm-line">
              {blocks.map((block) => (
                <li key={block.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                  <div className="min-w-0 flex-1">
                    <span className="font-medium">{capital(formatBookingDate(block.date, "es"))}</span>
                    <span className="text-crm-muted"> · {block.start_time ? `${block.start_time} – ${block.end_time}` : "todo el día"}</span>
                    {block.note && <span className="text-crm-muted"> · {block.note}</span>}
                  </div>
                  <form action={deleteBookingBlockAction}>
                    <input type="hidden" name="id" value={block.id} />
                    <button className="crm-btn !px-3 !py-1 text-xs">Quitar</button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {past.length > 0 && (
        <Panel title="Anteriores y canceladas" flush>
          <ul className="divide-y divide-crm-line">
            {past.map((booking) => (
              <BookingRow key={booking.id} booking={booking} actions={booking.date >= today} />
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}
