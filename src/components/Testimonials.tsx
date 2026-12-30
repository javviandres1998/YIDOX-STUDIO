import { Eyebrow } from "@/components/Eyebrow";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import type { PublicTestimonial } from "@/lib/reviews";
import { fmt } from "@/i18n/config";
import type { UiText } from "@/i18n/ui";

function Stars({ rating, label }: { rating: number; label: string }) {
  return (
    <p className="text-lg tracking-[0.15em] text-amber-400" aria-label={fmt(label, { rating })}>
      {"★".repeat(rating)}
      <span className="text-black/15">{"★".repeat(5 - rating)}</span>
    </p>
  );
}

/** Opiniones de clientes publicadas desde el CRM. Si no hay ninguna, la sección no se muestra. */
export function Testimonials({ items, t }: { items: PublicTestimonial[]; t: UiText["testimonials"] }) {
  if (items.length === 0) return null;
  return (
    <section id="opiniones" className="bg-brand-surface px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <RevealOnScroll>
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h2 className="mt-4 max-w-3xl text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
            {t.title}
          </h2>
        </RevealOnScroll>
        <div className={`mt-14 grid grid-cols-1 gap-6 ${items.length > 1 ? "md:grid-cols-2" : ""} ${items.length > 2 ? "lg:grid-cols-3" : ""}`}>
          {items.map((item, index) => (
            <RevealOnScroll key={item.id} delay={index * 0.06}>
              <figure className="flex h-full flex-col rounded-2xl border border-black/10 bg-brand-paper p-7">
                <Stars rating={item.rating} label={t.stars} />
                <blockquote className="mt-4 flex-1 text-pretty leading-relaxed text-brand-ink">«{item.quote}»</blockquote>
                <figcaption className="mt-6 border-t border-black/10 pt-4">
                  <p className="font-heading font-medium">{item.author}</p>
                  {(item.role || item.company) && (
                    <p className="mt-0.5 text-sm text-brand-muted">{[item.role, item.company].filter(Boolean).join(" · ")}</p>
                  )}
                </figcaption>
              </figure>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
