import { Eyebrow } from "@/components/Eyebrow";
import { RevealOnScroll } from "@/components/RevealOnScroll";

const RINGS = ["border-brand-coral", "border-brand-teal", "border-brand-indigo", "border-brand-sand"];

export const PROCESS_STEPS = [
  {
    title: "Descubrimiento",
    description:
      "Analizamos tu negocio, tus herramientas y tus procesos actuales para detectar dónde la IA y la automatización tienen más impacto.",
  },
  {
    title: "Diseño del flujo",
    description:
      "Diseñamos el flujo de trabajo paso a paso, contigo, antes de escribir una sola línea de código.",
  },
  {
    title: "Implementación",
    description:
      "Construimos la automatización o el agente de IA, lo conectamos a tus herramientas y lo probamos a fondo antes de ponerlo en marcha.",
  },
  {
    title: "Medición y optimización",
    description:
      "Medimos el impacto real —tiempo ahorrado, errores evitados, resultados— y ajustamos la automatización para que siga mejorando.",
  },
];

export function Process() {
  return (
    <section id="proceso" className="bg-brand-paper px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <RevealOnScroll>
          <Eyebrow>Cómo trabajamos</Eyebrow>
          <h2 className="mt-4 max-w-2xl text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
            Un proceso claro, de principio a fin
          </h2>
        </RevealOnScroll>

        <div className="mt-16 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((step, index) => (
            <RevealOnScroll key={step.title} delay={index * 0.1}>
              <div className="relative flex h-full flex-col gap-4">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-10 w-10 flex-none items-center justify-center rounded-full border-2 font-heading text-sm text-brand-ink ${RINGS[index % RINGS.length]}`}
                  >
                    {index + 1}
                  </span>
                  {index < PROCESS_STEPS.length - 1 && (
                    <span className="hidden h-px flex-1 bg-black/10 sm:block" aria-hidden="true" />
                  )}
                </div>
                <h3 className="font-heading text-lg font-medium">{step.title}</h3>
                <p className="text-sm leading-relaxed text-brand-muted">{step.description}</p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
