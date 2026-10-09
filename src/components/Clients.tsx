import { Eyebrow } from "@/components/Eyebrow";
import { RevealOnScroll } from "@/components/RevealOnScroll";

const SECTORS = [
  {
    title: "Clínicas de fisioterapia y salud",
    description:
      "Citas confirmadas al instante, recordatorio 24 horas antes, seguimiento tras el alta y control de bonos de sesiones.",
    dot: "bg-brand-coral",
  },
  {
    title: "Peluquerías y centros de estética",
    description:
      "Un agente de IA atiende WhatsApp a cualquier hora, entiende audios y deja la cita reservada en el calendario.",
    dot: "bg-brand-teal",
  },
  {
    title: "Inmobiliarias y equipos comerciales",
    description:
      "Los leads pasan del formulario al CRM, nadie se queda sin seguimiento y cada mañana salen los recordatorios de visitas.",
    dot: "bg-brand-indigo",
  },
  {
    title: "Empresas de servicios en crecimiento",
    description:
      "Informes, avisos internos y contenido para redes que hoy se preparan a mano y pueden funcionar solos.",
    dot: "bg-brand-sand",
  },
];

export function Clients() {
  return (
    <section id="para-quien" className="bg-brand-mist px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <RevealOnScroll>
          <Eyebrow>Para quién trabajamos</Eyebrow>
          <h2 className="mt-4 max-w-3xl text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
            Empresas que quieren crecer sin contratar a más gente solo para tareas repetitivas
          </h2>
          <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">
            Trabajamos con pequeñas y medianas empresas. Estos son los sectores para los que ya
            hemos construido soluciones, y lo que resolvemos en cada uno.
          </p>
        </RevealOnScroll>

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {SECTORS.map((sector, index) => (
            <RevealOnScroll key={sector.title} delay={(index % 2) * 0.08}>
              <div className="flex h-full flex-col rounded-2xl border border-black/5 bg-brand-surface p-6 sm:p-8">
                <span className={`h-2.5 w-2.5 rounded-full ${sector.dot}`} aria-hidden="true" />
                <h3 className="mt-5 font-heading text-xl font-medium leading-snug">{sector.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-brand-muted">{sector.description}</p>
              </div>
            </RevealOnScroll>
          ))}
        </div>

        <RevealOnScroll delay={0.1}>
          <p className="mt-12 max-w-2xl text-pretty text-base leading-relaxed text-brand-muted">
            ¿Tu sector no está aquí? Si en tu empresa hay una tarea que se repite cada semana,
            lo más probable es que se pueda automatizar.{" "}
            <a
              href="#contacto"
              className="font-medium text-brand-ink underline decoration-brand-coral decoration-2 underline-offset-4 transition-colors hover:text-brand-indigo-deep"
            >
              Cuéntanos tu caso
            </a>
            .
          </p>
        </RevealOnScroll>
      </div>
    </section>
  );
}
