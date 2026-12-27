import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

type CtaButtonsProps = {
  variant?: "dark" | "light";
  /** "start" alinea los botones a la izquierda (cabeceras con texto alineado a la izquierda). */
  align?: "center" | "start";
  className?: string;
};

/**
 * Par de CTA reutilizado en el Hero y repetido en varios puntos de scroll
 * de la página, para dar más oportunidades de conversión en el momento en
 * que el visitante esté interesado.
 */
export function CtaButtons({ variant = "light", align = "center", className }: CtaButtonsProps) {
  const isDark = variant === "dark";

  return (
    <div className={`flex flex-col gap-4 sm:flex-row ${align === "start" ? "items-start" : "items-center"} ${className ?? ""}`}>
      <a
        href={siteConfig.booking.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center rounded-full bg-brand-accent px-8 py-3 text-sm font-semibold text-brand-ink transition-colors duration-200 hover:bg-brand-accent-dark"
      >
        Habla con nosotros
      </a>
      <Link
        href="/#contacto"
        className={
          isDark
            ? "inline-flex items-center justify-center rounded-full border border-white/25 px-8 py-3 text-sm font-semibold text-brand-paper transition-colors duration-200 hover:border-brand-accent hover:text-brand-accent"
            : "inline-flex items-center justify-center rounded-full border border-black/20 px-8 py-3 text-sm font-semibold text-brand-ink transition-colors duration-200 hover:border-brand-indigo-deep hover:text-brand-indigo-deep"
        }
      >
        Solicita una automatización
      </Link>
    </div>
  );
}
