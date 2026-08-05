import { RevealOnScroll } from "@/components/RevealOnScroll";

const SERVICES = [
  {
    title: "Automatización de procesos",
    description:
      "Nos encargamos de que las tareas repetitivas —introducir datos, mover información entre programas, generar informes— se hagan solas, sin errores y sin que nadie tenga que acordarse de hacerlas.",
  },
  {
    title: "Agentes de IA",
    description:
      "Diseñamos agentes de inteligencia artificial que atienden clientes, cualifican leads o responden preguntas frecuentes las 24 horas, con el tono y el criterio de tu negocio.",
  },
  {
    title: "Integración de IA en tus herramientas",
    description:
      "No hace falta cambiar de software. Conectamos IA a las herramientas que ya usas —tu CRM, tu correo, tus hojas de cálculo— para que trabajen mejor juntas.",
  },
  {
    title: "Páginas web y SEO",
    description:
      "Diseñamos y desarrollamos páginas web profesionales para tu negocio, optimizadas para posicionar en Google desde el primer día, para que tu web trabaje también para conseguir clientes.",
  },
  {
    title: "Desarrollo de SaaS a medida",
    description:
      "Construimos aplicaciones y plataformas SaaS a medida para cualquier empresa, adaptadas a tu operativa real en lugar de forzarte a encajar en un software genérico.",
  },
  {
    title: "CRM y bases de datos personalizadas",
    description:
      "Diseñamos CRM y bases de datos hechas a medida de cómo trabaja tu empresa, para que la información de clientes, ventas y operaciones esté siempre ordenada y accesible.",
  },
  {
    title: "Consultoría IA para pymes",
    description:
      "Te ayudamos a identificar dónde la IA tiene sentido en tu negocio —y dónde no— con un plan claro, medible y sin jerga técnica innecesaria.",
  },
];

export function Services() {
  return (
    <section id="servicios" className="bg-brand-paper px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <RevealOnScroll>
          <p className="font-heading text-xs font-medium uppercase tracking-[0.3em] text-brand-accent">
            Qué hacemos
          </p>
          <h2 className="mt-4 max-w-2xl text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
            Automatización e IA aplicadas a tu negocio, no experimentos de laboratorio
          </h2>
        </RevealOnScroll>

        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((service, index) => (
            <RevealOnScroll key={service.title} delay={index * 0.08}>
              <div className="flex h-full flex-col border-t border-black/10 pt-6">
                <span className="font-heading text-sm text-brand-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-heading text-xl font-medium leading-snug">{service.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-brand-muted">{service.description}</p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
