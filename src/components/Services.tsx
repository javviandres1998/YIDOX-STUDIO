import Link from "next/link";
import { Eyebrow } from "@/components/Eyebrow";
import { RevealOnScroll } from "@/components/RevealOnScroll";

const PILLARS = [
  {
    title: "Automatización e IA",
    summary: "Las tareas repetitivas se hacen solas, sin errores y sin que nadie tenga que acordarse.",
    bar: "bg-brand-coral",
    dot: "bg-brand-coral",
    tags: ["Automatizaciones n8n", "Agentes de IA", "WhatsApp", "Consultoría IA"],
    links: [
      { href: "/servicios/automatizacion-n8n", label: "Automatización con n8n" },
      { href: "/servicios/agentes-ia-whatsapp", label: "Agentes de IA para WhatsApp" },
    ],
  },
  {
    title: "Páginas web y SEO",
    summary: "Una web rápida que te encuentran en Google y que convierte visitas en clientes.",
    bar: "bg-brand-teal",
    dot: "bg-brand-teal",
    tags: ["Diseño a medida", "SEO local", "Reservas y pedidos online"],
    links: [{ href: "/servicios/diseno-web-martorell", label: "Diseño web" }],
  },
  {
    title: "Software a medida",
    summary: "Tu CRM y tus herramientas adaptados a cómo trabajas, no al revés.",
    bar: "bg-brand-indigo",
    dot: "bg-brand-indigo",
    tags: ["CRM", "Paneles y estadísticas", "Caja, facturas y fichajes"],
    links: [{ href: "/servicios/crm-a-medida", label: "CRM a medida" }],
  },
];

export function Services() {
  return (
    <section id="servicios" className="border-y border-black/10 bg-brand-surface px-6 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <RevealOnScroll>
          <Eyebrow>Qué hacemos</Eyebrow>
          <h2 className="mt-4 max-w-3xl text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
            Web, software e IA, conectados en un solo sistema
          </h2>
        </RevealOnScroll>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PILLARS.map((pillar, index) => (
            <RevealOnScroll key={pillar.title} delay={index * 0.08}>
              <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-brand-paper">
                <span className={`h-1.5 w-full ${pillar.bar}`} aria-hidden="true" />
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <h3 className="font-heading text-xl font-medium leading-snug">{pillar.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-brand-muted">{pillar.summary}</p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {pillar.tags.map((tag) => (
                      <li
                        key={tag}
                        className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-brand-surface px-3 py-1 text-xs font-medium text-brand-ink"
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${pillar.dot}`} aria-hidden="true" />
                        {tag}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-col gap-2 border-t border-black/10 pt-5">
                    {pillar.links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="group inline-flex items-center justify-between gap-3 text-sm font-semibold text-brand-ink hover:text-brand-indigo-deep"
                      >
                        {link.label}
                        <span className="text-brand-accent transition-transform group-hover:translate-x-0.5" aria-hidden="true">→</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
