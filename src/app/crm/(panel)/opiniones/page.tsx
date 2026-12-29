import { requireUser } from "@/lib/auth";
import { getReviewSettings, listTestimonials, type Testimonial } from "@/lib/reviews";
import {
  createTestimonialAction,
  deleteTestimonialAction,
  moveTestimonialAction,
  saveReviewSettingsAction,
  setTestimonialStatusAction,
  updateTestimonialAction,
} from "@/app/crm/actions";
import { PageHeader, Panel, Pill, StatCard, formatDate } from "@/components/crm/ui";
import { ConfirmButton } from "@/components/crm/ConfirmButton";

export const metadata = { title: "Opiniones" };

const STATUS = {
  pendiente: { label: "Por revisar", className: "bg-amber-500/10 text-crm-warn ring-amber-500/25" },
  publicado: { label: "En la web", className: "bg-emerald-500/10 text-crm-positive ring-emerald-500/25" },
  oculto: { label: "Oculta", className: "bg-crm-sunken text-crm-muted ring-crm-line" },
} as const;

function Stars({ rating }: { rating: number }) {
  return (
    <span className="tracking-widest text-amber-400" aria-label={`${rating} de 5`}>
      {"★".repeat(rating)}
      <span className="text-crm-line">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

function Fields({ item }: { item?: Testimonial }) {
  return (
    <>
      <textarea name="quote" required rows={3} defaultValue={item?.quote} placeholder="La opinión del cliente" className="crm-input" />
      <div className="grid grid-cols-2 gap-3 [&>*]:min-w-0">
        <input name="author" required defaultValue={item?.author} placeholder="Nombre" className="crm-input" />
        <input name="role" defaultValue={item?.role ?? ""} placeholder="Cargo" className="crm-input" />
        <input name="company" defaultValue={item?.company ?? ""} placeholder="Empresa" className="crm-input" />
        <select name="rating" defaultValue={item?.rating ?? 5} className="crm-input" aria-label="Estrellas">
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {"★".repeat(value)}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}

export default async function ReviewsPage() {
  await requireUser();
  const [items, settings] = await Promise.all([listTestimonials(), getReviewSettings()]);
  const published = items.filter((item) => item.status === "publicado");
  const pending = items.filter((item) => item.status === "pendiente");
  const average = items.length ? items.reduce((sum, item) => sum + item.rating, 0) / items.length : 0;

  return (
    <>
      <PageHeader
        eyebrow="Mi web"
        title="Opiniones"
        description="Pide la opinión al entregar un proyecto (botón «Pedir opinión» en el proyecto o en la ficha del cliente). Las que apruebes salen en la portada."
      />

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3 [&>*]:min-w-0">
        <StatCard label="En la web" value={String(published.length)} note={published.length ? "Sección «Opiniones» visible" : "La sección no se muestra hasta publicar una"} />
        <StatCard label="Por revisar" value={String(pending.length)} note="Recibidas de clientes" />
        <StatCard label="Media" value={items.length ? `${average.toFixed(1)} ★` : "—"} note={`${items.length} opinión(es) en total`} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 [&>*]:min-w-0">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Panel title="Opiniones" flush>
            {items.length === 0 ? (
              <p className="px-6 py-5 text-sm text-crm-muted">Todavía no hay ninguna. Pide la primera desde un proyecto entregado.</p>
            ) : (
              <ul className="divide-y divide-crm-line">
                {items.map((item) => {
                  const status = STATUS[item.status] ?? STATUS.oculto;
                  const index = published.findIndex((row) => row.id === item.id);
                  return (
                    <li key={item.id} className="px-6 py-5">
                      <div className="flex flex-wrap items-center gap-3">
                        <Stars rating={item.rating} />
                        <Pill label={status.label} className={status.className} />
                        {!item.consent && <Pill label="Sin permiso para publicar" className="bg-crm-sunken text-crm-muted ring-crm-line" />}
                        <span className="ml-auto text-xs text-crm-muted">{item.source === "manual" ? "Añadida a mano" : formatDate(item.created_at)}</span>
                      </div>
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">«{item.quote}»</p>
                      <p className="mt-2 text-sm font-medium">
                        {item.author}
                        <span className="font-normal text-crm-muted">{[item.role, item.company].filter(Boolean).map((part) => ` · ${part}`).join("")}</span>
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {item.status !== "publicado" && item.consent ? (
                          <form action={setTestimonialStatusAction}>
                            <input type="hidden" name="id" value={item.id} />
                            <input type="hidden" name="status" value="publicado" />
                            <button className="crm-btn-primary">Publicar en la web</button>
                          </form>
                        ) : null}
                        {item.status !== "oculto" && (
                          <form action={setTestimonialStatusAction}>
                            <input type="hidden" name="id" value={item.id} />
                            <input type="hidden" name="status" value="oculto" />
                            <button className="crm-btn">{item.status === "publicado" ? "Quitar de la web" : "Ocultar"}</button>
                          </form>
                        )}
                        {index >= 0 &&
                          (["up", "down"] as const).map((dir) => (
                            <form key={dir} action={moveTestimonialAction}>
                              <input type="hidden" name="id" value={item.id} />
                              <input type="hidden" name="dir" value={dir} />
                              <button
                                disabled={dir === "up" ? index === 0 : index === published.length - 1}
                                className="crm-btn disabled:opacity-40"
                                aria-label={dir === "up" ? "Subir" : "Bajar"}
                              >
                                {dir === "up" ? "↑" : "↓"}
                              </button>
                            </form>
                          ))}
                        <details className="w-full">
                          <summary className="cursor-pointer text-xs text-crm-muted hover:text-crm-link">Editar o borrar</summary>
                          <form action={updateTestimonialAction} className="mt-3 flex flex-col gap-3">
                            <input type="hidden" name="id" value={item.id} />
                            <Fields item={item} />
                            <div className="flex items-center gap-3">
                              <button className="crm-btn">Guardar</button>
                              <span className="flex-1" />
                              <ConfirmButton message="¿Borrar esta opinión?" formAction={deleteTestimonialAction}>
                                Borrar
                              </ConfirmButton>
                            </div>
                          </form>
                        </details>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        </div>

        <aside className="flex flex-col gap-6">
          <Panel title="Reseñas en Google">
            <form action={saveReviewSettingsAction} className="flex flex-col gap-3">
              <label className="crm-label" htmlFor="googleReviewUrl">
                Enlace para escribir una reseña
              </label>
              <input
                id="googleReviewUrl"
                name="googleReviewUrl"
                defaultValue={settings.googleReviewUrl}
                placeholder="Enlace de Google o Place ID (ChIJ…)"
                className="crm-input"
              />
              <div>
                <button className="crm-btn">Guardar</button>
              </div>
            </form>
            <div className="mt-4 flex flex-col gap-2 text-xs leading-relaxed text-crm-muted">
              <p>
                <strong className="text-crm-text">Opción fácil:</strong> abre el{" "}
                <a href="https://developers.google.com/maps/documentation/places/web-service/place-id" target="_blank" rel="noopener noreferrer" className="text-crm-link hover:underline">
                  buscador de Place ID de Google
                </a>
                , escribe «Yidox Studio», copia el código que empieza por <code>ChIJ</code> y pégalo aquí: el CRM crea el enlace.
              </p>
              <p>
                <strong className="text-crm-text">O desde Google:</strong> con tu cuenta, busca «mi negocio» y pulsa <strong>Pedir reseñas</strong> (o
                «Recibir más reseñas» en la app de Google Maps → tu perfil de empresa) y copia el enlace.
              </p>
              {settings.googleReviewUrl && (
                <a href={settings.googleReviewUrl} target="_blank" rel="noopener noreferrer" className="text-crm-link hover:underline">
                  Probar el enlace guardado ↗
                </a>
              )}
            </div>
          </Panel>

          <Panel title="Añadir a mano">
            <form action={createTestimonialAction} className="flex flex-col gap-3">
              <Fields />
              <div>
                <button className="crm-btn-primary">Añadir y publicar</button>
              </div>
            </form>
            <p className="mt-3 text-xs text-crm-muted">Para opiniones que te han dado por otro lado (WhatsApp, email…), con su permiso.</p>
          </Panel>
        </aside>
      </div>
    </>
  );
}
