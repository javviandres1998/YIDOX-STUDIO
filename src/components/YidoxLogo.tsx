"use client";

import { motion, useReducedMotion } from "framer-motion";

const PALETTES = {
  dark: { coral: "#FF7A5C", teal: "#3EE5CE", indigo: "#7C7EFB", stroke: "#F5F3EF", muted: "#9CA3AF" },
  light: { coral: "#FF6B4A", teal: "#2DD4BF", indigo: "#6366F1", stroke: "#151515", muted: "#6B7280" },
} as const;

const WORDMARK_PATHS = [
  "M 224 60 L 250 102",
  "M 276 60 L 250 102",
  "M 250 112 L 250 150",
  "M 360 60 L 360 150",
  "M 446 60 L 476 60 A 32 45 0 1 1 476 150 L 446 150",
  "M 580 71 A 34 34 0 1 1 579.99 71",
  "M 660 60 L 720 150",
  "M 720 60 L 660 150",
];

const EASE = [0.22, 1, 0.36, 1] as const;
const MARK_DELAY = 0.1;
const WORDMARK_DELAY = 0.4;
const WORDMARK_STAGGER = 0.06;
const STROKE_DURATION = 0.6;
const TAGLINE_DELAY = 1.1;

/**
 * Duración aproximada de la animación de entrada del logo, para poder retrasar
 * el resto del contenido del Hero. Con prefers-reduced-motion es instantánea.
 */
export function yidoxLogoDuration(prefersReducedMotion: boolean) {
  return prefersReducedMotion ? 0 : TAGLINE_DELAY;
}

type YidoxLogoProps = {
  /** "dark" = logo para fondo oscuro; "light" = logo para fondo claro. */
  variant?: "dark" | "light";
  /** "stacked" coloca la marca en Y encima del wordmark; "mark" muestra solo la Y. */
  layout?: "horizontal" | "stacked" | "mark";
  /** Muestra "STUDIO" bajo el wordmark. */
  tagline?: boolean;
  /** Dibuja el logo trazo a trazo al montarse. */
  animated?: boolean;
  className?: string;
};

/**
 * Logotipo de Yidox Studio en SVG inline (sin fondo): la marca en Y con los
 * tres trazos de color unidos en tres puntos, y el wordmark YIDOX en trazo fino.
 */
export function YidoxLogo({
  variant = "dark",
  layout = "horizontal",
  tagline = true,
  animated = false,
  className,
}: YidoxLogoProps) {
  const prefersReducedMotion = useReducedMotion();
  const animate = animated && !prefersReducedMotion;
  const colors = PALETTES[variant];
  const stacked = layout === "stacked";

  const markOnly = layout === "mark";

  const viewBox = markOnly
    ? "36 26 138 158"
    : stacked
      ? `216 26 512 ${tagline ? 330 : 284}`
      : `40 30 686 ${tagline ? 176 : 150}`;

  const draw = (delay: number) =>
    animate
      ? {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: { duration: STROKE_DURATION, delay, ease: EASE },
        }
      : {};

  const fade = (delay: number, opacity = 1) =>
    animate
      ? {
          initial: { opacity: 0 },
          animate: { opacity },
          transition: { duration: 0.4, delay, ease: EASE },
        }
      : {};

  return (
    <svg
      viewBox={viewBox}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Yidox Studio"
      className={className}
    >
      <g transform={stacked ? "translate(367 0)" : undefined}>
        <g fill="none" strokeWidth="12" strokeLinecap="round">
          <motion.path d="M 50 40 L 93 87" stroke={colors.coral} {...draw(MARK_DELAY)} />
          <motion.path d="M 160 40 L 117 87" stroke={colors.teal} {...draw(MARK_DELAY + 0.12)} />
          <motion.path d="M 105 170 L 105 108" stroke={colors.indigo} {...draw(MARK_DELAY + 0.24)} />
        </g>
        <motion.path
          d="M 93 87 L 117 87 L 105 108 Z"
          fill="none"
          stroke={colors.muted}
          strokeWidth="1.5"
          opacity={0.6}
          {...fade(MARK_DELAY + 0.6, 0.6)}
        />
        <motion.circle cx="93" cy="87" r="5.5" fill={colors.coral} {...fade(MARK_DELAY + 0.5)} />
        <motion.circle cx="117" cy="87" r="5.5" fill={colors.teal} {...fade(MARK_DELAY + 0.55)} />
        <motion.circle cx="105" cy="108" r="5.5" fill={colors.indigo} {...fade(MARK_DELAY + 0.6)} />
      </g>

      {!markOnly && (
      <g transform={stacked ? "translate(0 140)" : undefined}>
        <g fill="none" stroke={colors.stroke} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          {WORDMARK_PATHS.map((d, index) => (
            <motion.path key={d} d={d} {...draw(WORDMARK_DELAY + index * WORDMARK_STAGGER)} />
          ))}
        </g>

        {tagline && (
          <motion.g {...fade(TAGLINE_DELAY)}>
            <circle cx="377" cy="190" r="2.5" fill={colors.muted} />
            <text
              x="472"
              y="195"
              textAnchor="middle"
              fontFamily="Helvetica Neue, Arial, sans-serif"
              fontWeight="500"
              fontSize="14"
              letterSpacing="7"
              fill={colors.muted}
            >
              STUDIO
            </text>
            <circle cx="567" cy="190" r="2.5" fill={colors.muted} />
          </motion.g>
        )}
      </g>
      )}
    </svg>
  );
}
