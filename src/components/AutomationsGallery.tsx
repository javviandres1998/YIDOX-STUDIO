import { RevealOnScroll } from "@/components/RevealOnScroll";
import { JsonLd } from "@/components/JsonLd";
import { automations } from "@/data/automations";
import { buildServiceJsonLd } from "@/lib/jsonld";

function FlowPlaceholderIcon() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className="h-8 w-8 text-brand-muted"
      aria-hidden="true"
    >
      <circle cx="12" cy="16" r="5" />
      <circle cx="12" cy="48" r="5" />
      <circle cx="52" cy="32" r="5" />
      <path d="M17 16 H32 V32 H47" />
      <path d="M17 48 H32 V32" />
    </svg>
  );
}

export function AutomationsGallery() {
  return (
    <section id="automatizaciones" className="border-y border-black/10 bg-neutral-50 px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <RevealOnScroll>
          <p className="font-heading text-xs font-medium uppercase tracking-[0.3em] text-brand-accent">
            Automatizaciones con n8n
          </p>
          <h2 className="mt-4 max-w-2xl text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
            Ejemplos reales de automatizaciones para tu empresa
          </h2>
          <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">
            n8n es la herramienta que usamos para conectar tus aplicaciones y automatizar
            procesos completos, sin depender de desarrollos a medida ni de licencias caras.
            Estos son ejemplos editables de automatizaciones que podemos construir para tu
            negocio — cada proyecto real se diseña a medida.
          </p>
        </RevealOnScroll>

        <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-2">
          {automations.map((automation, index) => (
            <RevealOnScroll key={automation.slug} delay={(index % 2) * 0.08}>
              <article
                id={`automatizaciones-${automation.slug}`}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-brand-paper"
              >
                <JsonLd data={buildServiceJsonLd(automation)} />

                {/*
                  Placeholder de la captura del flujo de n8n. Cuando tengas el
                  pantallazo real, guárdalo en `public${automation.imagePath}`
                  y sustituye este bloque por:
                  <Image src={automation.imagePath} alt={automation.imageAlt} width={640} height={360} className="aspect-video w-full object-cover" loading="lazy" />
                */}
                <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 border-b border-black/10 bg-neutral-100 px-6 text-center">
                  <FlowPlaceholderIcon />
                  <p className="text-xs font-medium uppercase tracking-wide text-brand-muted">
                    Captura del flujo pendiente
                  </p>
                  <p className="max-w-sm text-xs leading-relaxed text-brand-muted/80">
                    {automation.imageHint}
                  </p>
                  <code className="rounded bg-black/5 px-2 py-1 text-[11px] text-brand-muted">
                    public{automation.imagePath}
                  </code>
                </div>

                <div className="flex flex-1 flex-col gap-4 p-6 sm:p-8">
                  <h3 className="font-heading text-xl font-medium leading-snug">{automation.title}</h3>
                  <p className="text-sm leading-relaxed text-brand-muted">{automation.description}</p>

                  <ul className="mt-2 flex flex-col gap-2">
                    {automation.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2 text-sm text-brand-ink">
                        <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-brand-accent" aria-hidden="true" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
