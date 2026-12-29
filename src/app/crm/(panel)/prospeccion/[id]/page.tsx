import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getProspect, getProspectEvents, getProspectTemplates } from "@/lib/prospects-db";
import { CLIENT_SECTORS } from "@/data/crm";
import { PROSPECT_STATUSES, contactLinks, fillTemplate, prospectStatus, scoreProspect, whatsappNumber } from "@/data/prospeccion";
import { todayInSpain } from "@/lib/seasons";
import {
  addProspectNoteAction,
  convertProspectAction,
  deleteProspectAction,
  setProspectFollowUpAction,
  setProspectStatusAction,
  updateProspectAction,
} from "@/app/crm/actions";
import { PageHeader, Panel, Pill, formatDateTime, shortDate } from "@/components/crm/ui";
import { ScoreBadge } from "@/components/crm/ScoreBadge";
import { ProspectContact } from "@/components/crm/ProspectContact";
import { ConfirmButton } from "@/components/crm/ConfirmButton";

export const metadata = { title: "Empresa" };

const EVENT_ICONS: Record<string, string> = { whatsapp: "💬", email: "✉️", nota: "✎", estado: "◆", sistema: "•" };

export default async function ProspectPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const prospect = await getProspect(Number(id));
  if (!prospect) notFound();
  const [events, templates] = await Promise.all([getProspectEvents(prospect.id), getProspectTemplates()]);
  const status = prospectStatus(prospect.status);
  const links = contactLinks(prospect, templates);
  const breakdown = scoreProspect(prospect);
  const today = todayInSpain();
  const website = prospect.website ? (/^https?:\/\//i.test(prospect.website) ? prospect.website : `https://${prospect.website}`) : null;
  const maps = `https://www.google.com/maps/search/${encodeURIComponent([prospect.name, prospect.address || prospect.city].filter(Boolean).join(" "))}`;
  const phoneIsLandline = prospect.phone && !whatsappNumber(prospect.phone);

  return (
    <>
      <PageHeader
        back={{ href: "/crm/prospeccion", label: "Prospección" }}
        eyebrow={<Pill label={status.label} className={status.className} dot={status.dot} />}
        title={
          <span className="flex items-center gap-4">
            <ScoreBadge score={prospect.score_manual ?? prospect.score} manual={prospect.score_manual !== null} size="lg" />
            <span className="min-w-0">
              <span className="block truncate">{prospect.name}</span>
              <span className="mt-1 block text-sm font-normal text-crm-muted">{[prospect.sector ?? prospect.category, prospect.city].filter(Boolean).join(" · ") || "Sin sector"}</span>
            </span>
          </span>
        }
        actions={
          prospect.lead_id ? (
            <Link href={`/crm/embudo/${prospect.lead_id}`} className="crm-btn">
              Ver en el embudo →
            </Link>
          ) : (
            <form action={convertProspectAction}>
              <input type="hidden" name="id" value={prospect.id} />
              <button className="crm-btn-primary">Interesado: pasar a cliente</button>
            </form>
          )
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 [&>*]:min-w-0">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Panel title="Contactar">
            {!["interesado", "descartado"].includes(prospect.status) ? (
              <>
                <ProspectContact prospectId={prospect.id} whatsapp={links.whatsapp} email={links.email} />
                {phoneIsLandline && <p className="mt-2 text-xs text-crm-muted">El teléfono es fijo: no tiene WhatsApp. Llámalo o busca un móvil o email.</p>}
                <p className="mt-3 text-xs text-crm-muted">
                  Se abre el mensaje de tu <Link href="/crm/prospeccion/plantillas" className="text-crm-link hover:underline">plantilla</Link> ya personalizado. Al pulsar,
                  se apunta el contacto y se programa el seguimiento (a los 3 y a los 7 días).
                </p>
                {links.whatsapp && (
                  <details className="mt-4">
                    <summary className="cursor-pointer text-xs text-crm-muted hover:text-crm-link">Ver el mensaje de WhatsApp</summary>
                    <p className="mt-2 whitespace-pre-line rounded-xl bg-crm-sunken p-4 text-sm">{fillTemplate(templates.whatsapp, prospect)}</p>
                  </details>
                )}
              </>
            ) : (
              <p className="text-sm text-crm-muted">{prospect.status === "interesado" ? "Ya está en el embudo como oportunidad." : `Descartada${prospect.discard_reason ? `: ${prospect.discard_reason}` : "."}`}</p>
            )}

            <div className="mt-6 flex flex-wrap items-end gap-3 border-t border-crm-line pt-5">
              <form action={setProspectFollowUpAction} className="flex items-end gap-2">
                <input type="hidden" name="id" value={prospect.id} />
                <label>
                  <span className="crm-label">Próximo seguimiento</span>
                  <input name="date" type="date" defaultValue={prospect.next_action_date ?? ""} className="crm-input" />
                </label>
                <button className="crm-btn">Guardar</button>
              </form>
              {prospect.next_action_date && prospect.next_action_date <= today && <span className="pb-2.5 text-sm font-semibold text-crm-warn">Toca hoy</span>}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {PROSPECT_STATUSES.filter((item) => item.id !== prospect.status && item.id !== "descartado" && item.id !== "interesado").map((item) => (
                <form key={item.id} action={setProspectStatusAction}>
                  <input type="hidden" name="id" value={prospect.id} />
                  <input type="hidden" name="status" value={item.id} />
                  <button className="crm-btn">{item.id === "respondio" ? "Ha respondido" : item.label}</button>
                </form>
              ))}
            </div>
            {prospect.status !== "descartado" && (
              <form action={setProspectStatusAction} className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input type="hidden" name="id" value={prospect.id} />
                <input type="hidden" name="status" value="descartado" />
                <input name="reason" placeholder="Motivo (opcional): no le interesa, pide no contactar…" className="crm-input flex-1" />
                <button className="crm-btn-danger">Descartar</button>
              </form>
            )}
          </Panel>

          <Panel title="Historial">
            <form action={addProspectNoteAction} className="flex flex-col gap-2 sm:flex-row">
              <input type="hidden" name="id" value={prospect.id} />
              <input name="body" required placeholder="Nota: le llamé, dice que le escriba en enero…" className="crm-input flex-1" />
              <button className="crm-btn">Añadir nota</button>
            </form>
            {events.length > 0 && (
              <ul className="mt-5 flex flex-col gap-3">
                {events.map((event) => (
                  <li key={event.id} className="flex gap-3 text-sm">
                    <span className="w-5 flex-none text-center text-crm-muted" aria-hidden="true">
                      {EVENT_ICONS[event.kind] ?? "•"}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block">{event.body}</span>
                      <span className="text-xs text-crm-muted">{formatDateTime(event.created_at)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <aside className="flex flex-col gap-6">
          <Panel title="De un vistazo">
            <dl className="flex flex-col gap-2.5 text-sm">
              {website && (
                <div className="flex justify-between gap-4">
                  <dt className="text-crm-muted">Web</dt>
                  <dd className="truncate">
                    <a href={website} target="_blank" rel="noopener noreferrer" className="text-crm-link hover:underline">
                      {prospect.website?.replace(/^https?:\/\/(www\.)?/i, "")}
                    </a>
                  </dd>
                </div>
              )}
              {prospect.phone && (
                <div className="flex justify-between gap-4">
                  <dt className="text-crm-muted">Teléfono</dt>
                  <dd>
                    <a href={`tel:${prospect.phone.replace(/\s/g, "")}`} className="text-crm-link hover:underline">
                      {prospect.phone}
                    </a>
                  </dd>
                </div>
              )}
              {prospect.email && (
                <div className="flex justify-between gap-4">
                  <dt className="text-crm-muted">Email</dt>
                  <dd className="truncate">{prospect.email}</dd>
                </div>
              )}
              {prospect.google_rating !== null && (
                <div className="flex justify-between gap-4">
                  <dt className="text-crm-muted">Google</dt>
                  <dd>
                    {prospect.google_rating}★ · {prospect.google_reviews ?? 0} reseñas
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-crm-muted">Contactos</dt>
                <dd>
                  {prospect.attempts}
                  {prospect.last_contact_at && ` · último ${shortDate(prospect.last_contact_at)}`}
                </dd>
              </div>
              <a href={maps} target="_blank" rel="noopener noreferrer" className="mt-1 text-crm-link hover:underline">
                Ver en Google Maps ↗
              </a>
            </dl>
          </Panel>

          <Panel title={`Puntuación: ${breakdown.total}`}>
            <ul className="flex flex-col gap-1.5 text-sm">
              {breakdown.parts.map((part) => (
                <li key={part.label} className="flex justify-between gap-4">
                  <span className="text-crm-muted">{part.label}</span>
                  <span className="tabular-nums">+{part.points}</span>
                </li>
              ))}
            </ul>
            {prospect.score_manual !== null && <p className="mt-3 text-xs text-crm-warn">Corregida a mano: {prospect.score_manual}</p>}
          </Panel>

          <Panel title="Datos">
            <details>
              <summary className="cursor-pointer text-sm font-medium text-crm-link">Editar datos</summary>
              <form action={updateProspectAction} className="mt-4 flex flex-col gap-3">
                <input type="hidden" name="id" value={prospect.id} />
                <input name="name" required defaultValue={prospect.name} placeholder="Empresa" className="crm-input" />
                <input name="contact_name" defaultValue={prospect.contact_name ?? ""} placeholder="Persona de contacto" className="crm-input" />
                <select name="sector" defaultValue={prospect.sector ?? ""} className="crm-input" aria-label="Sector">
                  <option value="">Sin sector</option>
                  {CLIENT_SECTORS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <input name="phone" defaultValue={prospect.phone ?? ""} placeholder="Teléfono" className="crm-input" />
                <input name="email" type="email" defaultValue={prospect.email ?? ""} placeholder="Email" className="crm-input" />
                <input name="website" defaultValue={prospect.website ?? ""} placeholder="Web" className="crm-input" />
                <input name="city" defaultValue={prospect.city ?? ""} placeholder="Población" className="crm-input" />
                <input name="address" defaultValue={prospect.address ?? ""} placeholder="Dirección" className="crm-input" />
                <div className="grid grid-cols-3 gap-2 [&>*]:min-w-0">
                  <input name="google_rating" defaultValue={prospect.google_rating ?? ""} placeholder="Nota" aria-label="Nota en Google" className="crm-input" />
                  <input name="google_reviews" defaultValue={prospect.google_reviews ?? ""} placeholder="Reseñas" aria-label="Número de reseñas" className="crm-input" />
                  <input name="employees" defaultValue={prospect.employees ?? ""} placeholder="Empl." aria-label="Empleados" className="crm-input" />
                </div>
                <label>
                  <span className="crm-label">Puntuación a mano (vacío = automática)</span>
                  <input name="score_manual" type="number" min="0" max="100" defaultValue={prospect.score_manual ?? ""} className="crm-input" />
                </label>
                <textarea name="notes" rows={3} defaultValue={prospect.notes ?? ""} placeholder="Notas" className="crm-input" />
                <div className="flex items-center gap-3">
                  <button className="crm-btn">Guardar</button>
                  <span className="flex-1" />
                  <ConfirmButton message={`¿Borrar ${prospect.name} de prospección?`} formAction={deleteProspectAction}>
                    Borrar
                  </ConfirmButton>
                </div>
              </form>
            </details>
          </Panel>
        </aside>
      </div>
    </>
  );
}
