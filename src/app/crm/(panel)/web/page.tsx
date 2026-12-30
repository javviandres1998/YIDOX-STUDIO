import { requireUser } from "@/lib/auth";
import { getHomeSections, getOffer } from "@/lib/site-state";
import { HOME_SECTIONS } from "@/data/home-sections";
import { moveSectionAction, resetSectionsAction, saveOfferAction, toggleSectionAction } from "@/app/crm/actions";
import { PageHeader } from "@/components/crm/ui";
import { todayInSpain } from "@/lib/seasons";

export const metadata = { title: "Mi web" };

function Arrow({ up }: { up?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d={up ? "M10 15V5M5 10l5-5 5 5" : "M10 5v10M5 10l5 5 5-5"} />
    </svg>
  );
}

export default async function WebPage() {
  await requireUser();
  const [sections, offer] = await Promise.all([getHomeSections(), getOffer()]);
  const labelOf = (id: string) => HOME_SECTIONS.find((section) => section.id === id)?.label ?? id;
  const today = todayInSpain();
  const offerLive = offer.enabled && offer.text.trim() !== "" && (!offer.until || offer.until >= today);

  return (
    <>
      <PageHeader
        title="Mi web"
        description="Lo que cambies aquí se ve en la web al momento (recarga la página de la web para verlo)."
        actions={
          <a href="/" target="_blank" rel="noopener" className="crm-btn">
            Ver la web ↗
          </a>
        }
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="crm-card">
          <h2 className="font-heading text-lg font-medium">Orden de la portada</h2>
          <p className="mt-1 text-sm text-crm-muted">
            Sube, baja u oculta secciones. La cabecera con el chat va siempre arriba.
          </p>

          <ol className="mt-5 flex flex-col gap-2">
            <li className="flex items-center gap-3 rounded-xl bg-crm-sunken px-4 py-3 text-sm text-crm-muted">
              <span className="w-5 text-center font-heading">·</span>
              Cabecera (titular y chat) — fija
            </li>
            {sections.map((section, index) => (
              <li
                key={section.id}
                className={`flex items-center gap-3 rounded-xl px-4 py-2.5 ring-1 ring-inset ${
                  section.visible ? "bg-crm-surface ring-crm-line" : "bg-crm-sunken ring-crm-line opacity-70"
                }`}
              >
                <span className="w-5 text-center font-heading text-crm-muted">{index + 1}</span>
                <span className={`flex-1 text-sm font-medium ${section.visible ? "" : "text-crm-muted line-through"}`}>
                  {labelOf(section.id)}
                </span>
                <form action={toggleSectionAction}>
                  <input type="hidden" name="section" value={section.id} />
                  <button
                    className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                      section.visible
                        ? "bg-brand-teal/15 text-crm-positive ring-brand-teal/40"
                        : "bg-crm-text/5 text-crm-muted ring-crm-line"
                    }`}
                    aria-label={`${section.visible ? "Ocultar" : "Mostrar"} ${labelOf(section.id)}`}
                  >
                    {section.visible ? "Visible" : "Oculta"}
                  </button>
                </form>
                <form action={moveSectionAction} className="flex gap-1">
                  <input type="hidden" name="section" value={section.id} />
                  <button
                    name="direction"
                    value="up"
                    disabled={index === 0}
                    className="rounded-lg p-1.5 text-crm-muted hover:bg-crm-text/5 hover:text-crm-text disabled:opacity-25"
                    aria-label={`Subir ${labelOf(section.id)}`}
                  >
                    <Arrow up />
                  </button>
                  <button
                    name="direction"
                    value="down"
                    disabled={index === sections.length - 1}
                    className="rounded-lg p-1.5 text-crm-muted hover:bg-crm-text/5 hover:text-crm-text disabled:opacity-25"
                    aria-label={`Bajar ${labelOf(section.id)}`}
                  >
                    <Arrow />
                  </button>
                </form>
              </li>
            ))}
          </ol>
          <form action={resetSectionsAction} className="mt-4">
            <button className="text-sm text-crm-muted hover:text-crm-text">Volver al orden original</button>
          </form>
        </section>

        <section className="crm-card">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-heading text-lg font-medium">Oferta destacada</h2>
            <span
              className={`crm-pill ring-1 ring-inset ${
                offerLive ? "bg-brand-teal/15 text-crm-positive ring-brand-teal/40" : "bg-crm-text/5 text-crm-muted ring-crm-line"
              }`}
            >
              {offerLive ? "Publicada" : "No se ve"}
            </span>
          </div>
          <p className="mt-1 text-sm text-crm-muted">
            Sale como una barra flotante abajo, en todas las páginas de la web. El visitante la puede cerrar.
          </p>

          <form action={saveOfferAction} className="mt-5 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Texto de la oferta
              <input
                name="text"
                maxLength={140}
                defaultValue={offer.text}
                placeholder="Ej.: Enero: web + SEO local con el primer mes de mantenimiento gratis"
                className="crm-input"
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Texto del botón
                <input name="ctaLabel" maxLength={30} defaultValue={offer.ctaLabel} className="crm-input" />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                El botón lleva a
                <select name="href" defaultValue={offer.href} className="crm-input">
                  <option value="/#contacto">Formulario de contacto</option>
                  <option value="/#precios">Precios</option>
                  <option value="/#como-funciona">Cómo funciona</option>
                  <option value="/automatizaciones">Automatizaciones</option>
                </select>
              </label>
            </div>
            <details className="rounded-xl bg-crm-sunken px-4 py-3" open={Boolean(offer.translations?.en?.text || offer.translations?.ca?.text)}>
              <summary className="cursor-pointer text-sm font-medium">En inglés y en catalán</summary>
              <p className="mt-1 text-xs text-crm-muted">
                Para quien ve la web en otro idioma. Si lo dejas vacío, le sale el texto en español.
              </p>
              {(
                [
                  ["en", "English", "January: website + local SEO with the first month of maintenance free", "I want it"],
                  ["ca", "Català", "Gener: web + SEO local amb el primer mes de manteniment gratis", "El vull"],
                ] as const
              ).map(([lang, label, placeholder, cta]) => (
                <div key={lang} className="mt-3 grid gap-3 sm:grid-cols-[1fr_10rem]">
                  <label className="flex flex-col gap-1.5 text-sm font-medium">
                    Texto · {label}
                    <input name={`text_${lang}`} lang={lang} maxLength={140} defaultValue={offer.translations?.[lang]?.text ?? ""} placeholder={placeholder} className="crm-input" />
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm font-medium">
                    Botón · {label}
                    <input name={`cta_${lang}`} lang={lang} maxLength={30} defaultValue={offer.translations?.[lang]?.ctaLabel ?? ""} placeholder={cta} className="crm-input" />
                  </label>
                </div>
              ))}
            </details>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Se ve hasta el día (incluido)
              <input name="until" type="date" defaultValue={offer.until} className="crm-input sm:w-56" />
              <span className="text-xs font-normal text-crm-muted">Déjalo vacío para que no caduque.</span>
            </label>
            <label className="flex items-center gap-3 text-sm font-medium">
              <input name="enabled" type="checkbox" defaultChecked={offer.enabled} className="h-5 w-5 accent-[#ff6b4a]" />
              Publicar la oferta en la web
            </label>
            <div>
              <button className="crm-btn-primary">Guardar oferta</button>
            </div>
          </form>
        </section>
      </div>
    </>
  );
}
