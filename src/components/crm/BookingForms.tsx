"use client";

import { useActionState, useState } from "react";
import { addBookingBlockAction, saveBookingHoursAction, type BookingFormState } from "@/app/crm/booking-actions";
import type { BookingSettings, WeekDay } from "@/lib/bookings";

const DAYS: { id: WeekDay; label: string }[] = [
  { id: "1", label: "Lunes" },
  { id: "2", label: "Martes" },
  { id: "3", label: "Miércoles" },
  { id: "4", label: "Jueves" },
  { id: "5", label: "Viernes" },
  { id: "6", label: "Sábado" },
  { id: "7", label: "Domingo" },
];

function Message({ state }: { state: BookingFormState }) {
  if (state?.error) return <p className="text-sm text-crm-hot">{state.error}</p>;
  if (state?.ok) return <p className="text-sm text-crm-positive">{state.ok}</p>;
  return null;
}

/** Horario semanal en el que se pueden reservar llamadas. */
export function BookingHoursForm({ settings }: { settings: BookingSettings }) {
  const [state, action, pending] = useActionState<BookingFormState, FormData>(saveBookingHoursAction, null);
  const time = "crm-input !w-[7.5rem] !px-2 text-center tabular-nums";
  return (
    <form action={action} className="space-y-5">
      <label className="flex items-center gap-3">
        <input type="checkbox" name="enabled" defaultChecked={settings.enabled} className="h-4 w-4 accent-[var(--color-brand-accent)]" />
        <span className="text-sm font-medium">Se pueden reservar llamadas desde la web</span>
      </label>

      <div className="divide-y divide-crm-line rounded-xl ring-1 ring-crm-line">
        {DAYS.map((day) => {
          const [a, b] = settings.week[day.id];
          return (
            <div key={day.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
              <span className="w-24 flex-none text-sm font-medium">{day.label}</span>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-crm-muted">
                <span className="flex items-center gap-1.5">
                  <span className="w-14">Mañana</span>
                  <input type="time" step={900} name={`${day.id}-a-start`} defaultValue={a?.start} className={time} aria-label={`${day.label}, mañana, desde`} />
                  –
                  <input type="time" step={900} name={`${day.id}-a-end`} defaultValue={a?.end} className={time} aria-label={`${day.label}, mañana, hasta`} />
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-14">Tarde</span>
                  <input type="time" step={900} name={`${day.id}-b-start`} defaultValue={b?.start} className={time} aria-label={`${day.label}, tarde, desde`} />
                  –
                  <input type="time" step={900} name={`${day.id}-b-end`} defaultValue={b?.end} className={time} aria-label={`${day.label}, tarde, hasta`} />
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-crm-muted">Deja las horas vacías los días que no quieras llamadas. Para borrar una hora, bórrala del todo en el recuadro.</p>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block">
          <span className="crm-label">Duración de cada llamada</span>
          <select name="slotMinutes" defaultValue={settings.slotMinutes} className="crm-input mt-1.5">
            {[15, 20, 30, 45, 60].map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes} minutos
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="crm-label">Antelación mínima</span>
          <select name="noticeHours" defaultValue={settings.noticeHours} className="crm-input mt-1.5">
            {[0, 1, 2, 4, 12, 24, 48].map((hours) => (
              <option key={hours} value={hours}>
                {hours === 0 ? "Sin antelación" : hours < 24 ? `${hours} h antes` : `${hours / 24} día${hours > 24 ? "s" : ""} antes`}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="crm-label">Se puede reservar hasta</span>
          <select name="daysAhead" defaultValue={settings.daysAhead} className="crm-input mt-1.5">
            {[7, 14, 21, 30, 60].map((days) => (
              <option key={days} value={days}>
                {days} días vista
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button className="crm-btn-primary" disabled={pending}>
          {pending ? "Guardando…" : "Guardar horario"}
        </button>
        <Message state={state} />
      </div>
    </form>
  );
}

/** Bloquear un día o unas horas concretas. */
export function BookingBlockForm({ today }: { today: string }) {
  const [state, action, pending] = useActionState<BookingFormState, FormData>(addBookingBlockAction, null);
  const [allDay, setAllDay] = useState(true);
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="crm-label">Día</span>
          <input type="date" name="date" min={today} required className="crm-input mt-1.5" />
        </label>
        <label className="block">
          <span className="crm-label">Motivo (solo lo ves tú)</span>
          <input name="note" maxLength={200} className="crm-input mt-1.5" placeholder="Vacaciones, médico, otra reunión…" />
        </label>
      </div>
      <label className="flex items-center gap-3">
        <input type="checkbox" name="allDay" checked={allDay} onChange={(event) => setAllDay(event.target.checked)} className="h-4 w-4 accent-[var(--color-brand-accent)]" />
        <span className="text-sm">Todo el día</span>
      </label>
      {!allDay && (
        <div className="flex items-center gap-2 text-sm text-crm-muted">
          De
          <input type="time" step={900} name="start" required className="crm-input !w-[7.5rem] !px-2 text-center" />
          a
          <input type="time" step={900} name="end" required className="crm-input !w-[7.5rem] !px-2 text-center" />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button className="crm-btn" disabled={pending}>
          {pending ? "Guardando…" : "Bloquear"}
        </button>
        <Message state={state} />
      </div>
    </form>
  );
}
