import { Eyebrow } from "@/components/Eyebrow";
import { RevealOnScroll } from "@/components/RevealOnScroll";

const PILLARS = [
  {
    title: "Automatización e inteligencia artificial",
    summary:
      "Las tareas repetitivas se hacen solas, sin errores y sin que nadie tenga que acordarse de hacerlas.",
    bar: "bg-brand-coral",
    services: [
      {
        title: "Automatización de procesos",
        description:
          "Introducir datos, mover información entre programas o generar informes, de forma automática.",
      },
      {
        title: "Agentes de IA",
        description:
          "Atienden clientes, cualifican leads y responden preguntas frecuentes las 24 horas, con el tono de tu negocio.",
      },
      {
        title: "IA en tus herramientas",
        description:
          "Conectamos IA a lo que ya usas —tu CRM, tu correo, tus hojas de cálculo— sin cambiar de software.",
      },
      {
        title: "Consultoría IA para pymes",
        description:
          "Te decimos dónde la IA tiene sentido en tu negocio —y dónde no— con un plan claro y medible.",
      },
    ],
  },
  {
    title: "Páginas web y SEO",
    summary: "Una web profesional que también trabaja para conseguirte clientes.",
    bar: "bg-brand-teal",
    services: [
      {
        title: "Diseño y desarrollo web",
        description: "Páginas rápidas, cuidadas y pensadas para que el visitante te contacte.",
      },
      {
        title: "SEO desde el primer día",
        description: "Estructura, contenido y rendimiento optimizados para posicionar en Google.",
      },
      {
        title: "Web conectada a tu negocio",
        description:
          "El formulario entra directo en tu CRM y avisa a tu equipo, sin copiar nada a mano.",
      },
    ],
  },
  {
    title: "Software a medida",
    summary: "Aplicaciones adaptadas a cómo trabajas, en lugar de forzarte a encajar en un programa genérico.",
    bar: "bg-brand-indigo",
    services: [
      {
        title: "SaaS y aplicaciones",
        description: "Plataformas a medida de tu operativa real, listas para crecer contigo.",
      },
      {
        title: "CRM y bases de datos",
        description:
          "La información de clientes, ventas y operaciones, siempre ordenada y accesible.",
      },
      {
        title: "Paneles de control",
        description: "Los datos de tu negocio actualizados solos, en un único sitio.",
      },
    ],
  },
];

export function Services() {
  return (
    <section id="servicios" className="border-y border-black/10 bg-brand-surface px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <RevealOnScroll>
          <Eyebrow>Qué hacemos</Eyebrow>
          <h2 className="mt-4 max-w-2xl text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
            Tres áreas de trabajo que se conectan entre sí
          </h2>
          <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">
            Puedes contratarnos una sola o las tres. Lo habitual es empezar por el proceso que
            más tiempo te quita y ampliar a partir de ahí.
          </p>
        </RevealOnScroll>

        <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {PILLARS.map((pillar, index) => (
            <RevealOnScroll key={pillar.title} delay={index * 0.08}>
              <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-brand-paper">
                <span className={`h-1.5 w-full ${pillar.bar}`} aria-hidden="true" />
                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <span className="font-heading text-sm text-brand-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 font-heading text-2xl font-medium leading-snug">{pillar.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-brand-muted">{pillar.summary}</p>

                  <ul className="mt-8 flex flex-col gap-5 border-t border-black/10 pt-6">
                    {pillar.services.map((service) => (
                      <li key={service.title} className="flex items-start gap-3">
                        <span
                          className={`mt-2 h-1.5 w-1.5 flex-none rounded-full ${pillar.bar}`}
                          aria-hidden="true"
                        />
                        <div>
                          <h4 className="font-heading text-base font-medium">{service.title}</h4>
                          <p className="mt-1 text-sm leading-relaxed text-brand-muted">
                            {service.description}
                          </p>
                        </div>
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
