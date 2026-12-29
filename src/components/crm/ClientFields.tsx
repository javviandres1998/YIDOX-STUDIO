import { CLIENT_SECTORS } from "@/data/crm";
import type { Client } from "@/lib/sales-db";

/** Campos de la ficha de cliente (crear y editar). */
export function ClientFields({ client }: { client?: Client | null }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="sm:col-span-2">
        <span className="crm-label">Empresa o nombre *</span>
        <input name="name" required minLength={2} defaultValue={client?.name ?? ""} placeholder="Ej.: Clínica Fisiosalud" className="crm-input" />
      </label>
      <label>
        <span className="crm-label">Persona de contacto</span>
        <input name="contact_name" defaultValue={client?.contact_name ?? ""} placeholder="Nombre y apellido" className="crm-input" />
      </label>
      <label>
        <span className="crm-label">Sector</span>
        <select name="sector" defaultValue={client?.sector ?? ""} className="crm-input">
          <option value="">Sin indicar</option>
          {CLIENT_SECTORS.map((sector) => (
            <option key={sector} value={sector}>
              {sector}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="crm-label">Email</span>
        <input name="email" type="email" defaultValue={client?.email ?? ""} className="crm-input" />
      </label>
      <label>
        <span className="crm-label">Teléfono</span>
        <input name="phone" type="tel" defaultValue={client?.phone ?? ""} className="crm-input" />
      </label>
      <label>
        <span className="crm-label">Población</span>
        <input name="city" defaultValue={client?.city ?? ""} placeholder="Ej.: Martorell" className="crm-input" />
      </label>
      <label>
        <span className="crm-label">Web actual</span>
        <input name="website" defaultValue={client?.website ?? ""} placeholder="https://…" className="crm-input" />
      </label>
      <label className="sm:col-span-2">
        <span className="crm-label">Notas fijas</span>
        <textarea
          name="notes"
          rows={3}
          defaultValue={client?.notes ?? ""}
          placeholder="Lo que conviene recordar siempre: cómo es, quién decide, horarios…"
          className="crm-input"
        />
      </label>
    </div>
  );
}
