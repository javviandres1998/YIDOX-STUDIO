import { Eyebrow } from "@/components/Eyebrow";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { YidoxLogo } from "@/components/YidoxLogo";
import { founder } from "@/data/collaborators";

export function Team() {
  return (
    <section id="equipo" className="bg-brand-paper px-6 py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
        <RevealOnScroll>
          <Eyebrow>Quién está detrás</Eyebrow>
          <h2 className="mt-4 max-w-2xl text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
            Un estudio pequeño: hablas siempre con quien construye tu proyecto
          </h2>
          <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">
            Creemos que la IA no debería ser un lujo de las grandes empresas. Nuestra misión es que
            cada negocio con el que trabajamos recupere tiempo, cometa menos errores y pueda crecer
            sin contratar solo para tareas repetitivas.
          </p>
        </RevealOnScroll>

        <RevealOnScroll delay={0.1}>
          <article className="overflow-hidden rounded-2xl border border-black/10 bg-brand-surface">
            <span className="block h-1.5 w-full bg-brand-coral" aria-hidden="true" />
            <div className="flex flex-col gap-5 p-6 sm:p-8">
              <YidoxLogo variant="light" className="h-12 w-auto self-start" />
              <div>
                <h3 className="font-heading text-xl font-medium">{founder.name}</h3>
                <p className="mt-1 text-sm font-medium text-brand-ink">{founder.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-brand-muted">{founder.description}</p>
              </div>
              <a
                href={founder.url}
                target="_blank"
                rel="noopener noreferrer"
                className="self-start text-sm font-semibold text-brand-ink underline decoration-black/20 underline-offset-4 transition-colors hover:text-brand-indigo-deep"
              >
                Ver perfil en LinkedIn
              </a>
            </div>
          </article>
        </RevealOnScroll>
      </div>
    </section>
  );
}
