import { Eyebrow } from "@/components/Eyebrow";
import { RevealOnScroll } from "@/components/RevealOnScroll";

const BARS = ["bg-brand-coral", "bg-brand-teal", "bg-brand-indigo"];

const REASONS = [
  {
    title: "Ahorra tiempo real",
    description:
      "Automatizar tareas repetitivas libera horas cada semana que hoy se van en copiar y pegar datos entre programas, revisar correos uno a uno o montar informes a mano.",
  },
  {
    title: "Reduce errores",
    description:
      "Un proceso automatizado hace siempre lo mismo, de la misma forma. Menos fallos humanos, menos clientes descontentos y menos horas arreglando lo que se hizo mal.",
  },
  {
    title: "Escala sin contratar",
    description:
      "La IA y la automatización te permiten atender a más clientes y responder más rápido sin tener que ampliar el equipo al mismo ritmo que crece tu negocio.",
  },
];

export function WhyAI() {
  return (
    <section id="por-que-ia" className="bg-brand-paper px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <RevealOnScroll>
            <Eyebrow>Por qué la IA para pequeñas empresas</Eyebrow>
            <h2 className="mt-4 text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
              La inteligencia artificial ya no es solo cosa de grandes empresas
            </h2>
            <p className="mt-6 text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">
              Durante años, aplicar inteligencia artificial o automatizar procesos parecía
              reservado a corporaciones con equipos técnicos propios y presupuestos enormes.
              Hoy, cualquier pequeña o mediana empresa puede automatizar su trabajo repetitivo
              y aplicar IA de forma real —sin depender de desarrollos complejos ni de
              contrataciones adicionales—. Por eso cada vez más pymes confían en una agencia
              de inteligencia artificial como Yidox Studio para dar el salto.
            </p>
          </RevealOnScroll>

          <div className="flex flex-col gap-6">
            {REASONS.map((reason, index) => (
              <RevealOnScroll key={reason.title} delay={index * 0.1}>
                <div className="rounded-2xl border border-black/10 bg-brand-surface p-6 sm:p-8">
                  <span className={`block h-1 w-10 rounded-full ${BARS[index % BARS.length]}`} aria-hidden="true" />
                  <h3 className="mt-4 font-heading text-lg font-medium">{reason.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-muted">{reason.description}</p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
