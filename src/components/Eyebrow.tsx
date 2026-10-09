import type { ReactNode } from "react";

type EyebrowProps = {
  children: ReactNode;
  /** Úsalo en secciones de fondo oscuro. */
  onDark?: boolean;
  className?: string;
};

/**
 * Antetítulo de sección, precedido por los tres puntos de color de la marca
 * (los mismos tres nodos que unen la Y del logo).
 */
export function Eyebrow({ children, onDark = false, className }: EyebrowProps) {
  return (
    <p
      className={`flex items-center gap-3 font-heading text-xs font-medium uppercase tracking-[0.3em] ${
        onDark ? "text-brand-paper/70" : "text-brand-muted"
      } ${className ?? ""}`}
    >
      <span className="flex flex-none items-center gap-1" aria-hidden="true">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-coral" />
        <span className="h-1.5 w-1.5 rounded-full bg-brand-teal" />
        <span className="h-1.5 w-1.5 rounded-full bg-brand-indigo" />
      </span>
      <span>{children}</span>
    </p>
  );
}
