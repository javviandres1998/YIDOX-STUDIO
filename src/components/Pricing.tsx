import Link from "next/link";
import { Eyebrow } from "@/components/Eyebrow";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { formatEuros, pricingPlans } from "@/data/pricing";
import { PlanButton } from "@/components/PlanButton";
import { siteConfig } from "@/lib/site-config";
import type { BlackFridayDiscounts } from "@/data/home-sections";

function Check({ highlighted }: { highlighted?: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`mt-0.5 h-5 w-5 flex-none ${highlighted ? "text-brand-accent" : "text-brand-teal-deep"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 10.5 L8.5 14 L15 6.5" />
    </svg>
  );
}

type PricingProps = {
  /** Descuentos de Black Friday aprobados en el CRM (en %). */
  discounts?: BlackFridayDiscounts | null;
};

export function Pricing({ discounts }: PricingProps = {}) {
  return (
    <section id="precios" className="bg-brand-mist px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <RevealOnScroll className="text-center">
          <Eyebrow className="justify-center">Precios</Eyebrow>
          <h2 className="mx-auto mt-4 max-w-3xl text-balance font-heading text-3xl font-medium leading-tight sm:text-4xl">
            Precios claros desde el primer día
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">
            Elige el punto de partida. Vemos juntos qué necesitas y te damos el precio cerrado
            antes de empezar.{" "}
            <a
              href={siteConfig.booking.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-brand-ink underline decoration-brand-coral decoration-2 underline-offset-4 hover:text-brand-indigo-deep"
            >
              Reserva una llamada gratis
            </a>
            .
          </p>
          <p className="mx-auto mt-4 text-sm text-brand-muted">
            ¿No tienes claro cuál es el tuyo?{" "}
            <Link href="/que-necesito" className="font-medium text-brand-ink underline decoration-brand-coral decoration-2 underline-offset-4 hover:text-brand-indigo-deep">
              Haz el test «¿Qué necesito?»
            </Link>
          </p>
        </RevealOnScroll>

        <div className="mt-16 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3 lg:gap-5">
          {pricingPlans.map((plan, index) => {
            const featured = plan.highlighted;
            const discount = discounts?.[plan.id as keyof BlackFridayDiscounts] ?? 0;
            const finalPrice = discount > 0 ? Math.round(plan.priceFrom * (1 - discount / 100)) : plan.priceFrom;
            return (
              <RevealOnScroll key={plan.id} delay={index * 0.08} className={featured ? "lg:-my-4" : ""}>
                <article
                  className={`relative flex h-full flex-col rounded-3xl p-7 sm:p-8 ${
                    featured
                      ? "bg-brand-ink text-brand-paper shadow-2xl shadow-brand-indigo/20 ring-2 ring-brand-accent"
                      : "border border-black/10 bg-brand-surface"
                  }`}
                >
                  {featured && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand-accent px-4 py-1 text-xs font-semibold uppercase tracking-wider text-brand-ink">
                      El más elegido
                    </span>
                  )}

                  <h3 className="font-heading text-xl font-medium">{plan.name}</h3>
                  <p className={`mt-2 text-sm leading-relaxed ${featured ? "text-brand-paper/70" : "text-brand-muted"}`}>
                    {plan.tagline}
                  </p>

                  <div className="mt-8">
                    <p className={`text-sm ${featured ? "text-brand-paper/70" : "text-brand-muted"}`}>desde</p>
                    {discount > 0 && (
                      <p className="mt-1 flex items-center gap-2 text-sm">
                        <span className="rounded-full bg-brand-accent px-2.5 py-0.5 text-xs font-bold text-brand-ink">
                          Black Friday −{discount}%
                        </span>
                        <s className={featured ? "text-brand-paper/60" : "text-brand-muted"}>{formatEuros(plan.priceFrom)}</s>
                      </p>
                    )}
                    <p className="font-heading text-5xl font-medium tracking-tight">{formatEuros(finalPrice)}</p>
                    <p className={`mt-2 text-sm ${featured ? "text-brand-paper/80" : "text-brand-muted"}`}>
                      + <span className={`font-semibold ${featured ? "text-brand-paper" : "text-brand-ink"}`}>{plan.monthly} €/mes</span>{" "}
                      de mantenimiento el primer año
                    </p>
                  </div>

                  <ul className={`mt-8 flex flex-1 flex-col gap-3 border-t pt-6 text-sm ${featured ? "border-white/15" : "border-black/10"}`}>
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex gap-3 leading-relaxed">
                        <Check highlighted={featured} />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <p className={`mt-6 text-xs font-medium uppercase tracking-[0.15em] ${featured ? "text-brand-paper/60" : "text-brand-muted"}`}>
                    {plan.delivery}
                  </p>

                  <PlanButton
                    planId={plan.id}
                    className={`mt-4 inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-colors duration-200 ${
                      featured
                        ? "bg-brand-accent text-brand-ink hover:bg-brand-accent-dark"
                        : "border border-black/20 text-brand-ink hover:border-brand-indigo-deep hover:text-brand-indigo-deep"
                    }`}
                  >
                    {plan.cta}
                  </PlanButton>
                </article>
              </RevealOnScroll>
            );
          })}
        </div>

        <RevealOnScroll delay={0.1}>
          <p className="mx-auto mt-14 max-w-3xl text-center text-sm leading-relaxed text-brand-muted">
            Precios sin IVA. El mantenimiento incluye hosting, copias de seguridad, soporte y pequeños
            cambios, y es obligatorio durante el primer año; después, sigues si quieres. Los envíos de
            WhatsApp tienen un cupo mensual que se acuerda en la propuesta. Pago: 50 % al empezar y 50 %
            a la entrega.
          </p>
        </RevealOnScroll>
      </div>
    </section>
  );
}
