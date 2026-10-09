import { Eyebrow } from "@/components/Eyebrow";
import { RevealOnScroll } from "@/components/RevealOnScroll";

const FACTS = [
  {
    label: "Qué hacemos",
    text: "Automatización con inteligencia artificial, páginas web y software a medida.",
    bar: "bg-brand-coral",
  },
  {
    label: "Para quién",
    text: "Pequeñas y medianas empresas que pierden horas cada semana en tareas repetitivas.",
    bar: "bg-brand-teal",
  },
  {
    label: "Cómo",
    text: "A medida de tu negocio, sin plantillas genéricas, y contigo también después de la puesta en marcha.",
    bar: "bg-brand-indigo",
  },
];

export function Intro() {
  return (
    <section id="a-que-nos-dedicamos" className="bg-brand-paper px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <RevealOnScroll>
          <Eyebrow>A qué nos dedicamos</Eyebrow>
          <h2 className="mt-4 max-w-3xl text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
            Hacemos que tu empresa funcione con menos trabajo manual
          </h2>
          <p className="mt-6 max-w-3xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">
            Yidox Studio es una agencia de inteligencia artificial de Barcelona. Detectamos las
            tareas que tu equipo repite cada día —copiar datos, contestar los mismos mensajes,
            perseguir citas y leads— y las convertimos en procesos que funcionan solos. Cuando
            el proyecto lo pide, también construimos la página web, el CRM o la aplicación que
            lo sostiene, para que todo quede conectado.
          </p>
        </RevealOnScroll>

        <dl className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
          {FACTS.map((fact, index) => (
            <RevealOnScroll key={fact.label} delay={index * 0.08}>
              <div className="flex h-full flex-col">
                <span className={`h-1 w-10 rounded-full ${fact.bar}`} aria-hidden="true" />
                <dt className="mt-5 font-heading text-lg font-medium">{fact.label}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-brand-muted sm:text-base">{fact.text}</dd>
              </div>
            </RevealOnScroll>
          ))}
        </dl>
      </div>
    </section>
  );
}
