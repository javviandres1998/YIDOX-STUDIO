import { RevealOnScroll } from "@/components/RevealOnScroll";
import { CtaButtons } from "@/components/CtaButtons";

type CtaBandProps = {
  heading: string;
};

/**
 * Franja de CTA que se repite en varios puntos de scroll de la página
 * (además del Hero), para dar más oportunidades de conversión justo cuando
 * el visitante está interesado en lo que acaba de leer.
 */
export function CtaBand({ heading }: CtaBandProps) {
  return (
    <section className="border-y border-black/10 bg-brand-surface px-6 py-16">
      <RevealOnScroll className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
        <p className="text-pretty font-heading text-xl font-medium leading-snug sm:text-2xl">
          {heading}
        </p>
        <CtaButtons variant="light" />
      </RevealOnScroll>
    </section>
  );
}
