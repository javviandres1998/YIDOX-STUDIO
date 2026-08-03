import { RevealOnScroll } from "@/components/RevealOnScroll";

export function About() {
  return (
    <section id="sobre-nosotros" className="bg-brand-paper px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-4xl">
        <RevealOnScroll>
          <p className="font-heading text-xs font-medium uppercase tracking-[0.3em] text-brand-accent">
            Sobre Yidox Studio
          </p>
          <h2 className="mt-4 text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
            IA aplicada, sin jerga y sin depender de un equipo técnico propio
          </h2>
        </RevealOnScroll>

        <RevealOnScroll delay={0.1}>
          <div className="mt-8 flex flex-col gap-6 text-base leading-relaxed text-brand-muted sm:text-lg">
            <p>
              Yidox Studio es una agencia de inteligencia artificial especializada en pequeñas
              y medianas empresas. Creemos que la IA no debería ser un lujo reservado a las
              grandes corporaciones: con las herramientas adecuadas, cualquier empresa puede
              automatizar su trabajo repetitivo y aplicar inteligencia artificial de forma real
              y rentable.
            </p>
            <p>
              Nuestra misión es sencilla: que cada empresa con la que trabajamos recupere
              tiempo, reduzca errores y pueda crecer sin tener que contratar a más gente solo
              para hacer tareas repetitivas.
            </p>
            <p>
              Trabajamos con n8n y con las principales plataformas de IA del mercado,
              diseñando cada automatización a medida de tu negocio —nunca con plantillas
              genéricas— y acompañándote también después de la puesta en marcha.
            </p>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
