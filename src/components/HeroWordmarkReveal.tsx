"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";

const WORD = "YIDOX STUDIO";
const LETTER_STAGGER = 0.045;
const LETTER_DURATION = 0.5;
const START_DELAY = 0.1;

/**
 * Duración total de la animación letra a letra, para poder retrasar el resto
 * del contenido del Hero hasta que termine. Si el usuario prefiere menos
 * movimiento, la animación es instantánea (duración 0).
 */
export function heroWordmarkDuration(prefersReducedMotion: boolean) {
  if (prefersReducedMotion) return 0;
  return START_DELAY + (WORD.length - 1) * LETTER_STAGGER + LETTER_DURATION;
}

/**
 * Primera versión de la animación de entrada del wordmark "YIDOX STUDIO":
 * cada letra se revela en secuencia con un fade + slide sutil
 * (Framer Motion staggerChildren). Punto de partida sencillo, pensado para
 * iterarse más adelante (p. ej. animando el trazo del SVG real).
 */
export function HeroWordmarkReveal({ className }: { className?: string }) {
  const prefersReducedMotion = useReducedMotion();

  const container: Variants = {
    hidden: {},
    visible: {
      transition: prefersReducedMotion
        ? {}
        : { staggerChildren: LETTER_STAGGER, delayChildren: START_DELAY },
    },
  };

  const letter: Variants = prefersReducedMotion
    ? { hidden: { opacity: 1, y: 0 }, visible: { opacity: 1, y: 0 } }
    : {
        hidden: { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: LETTER_DURATION, ease: [0.22, 1, 0.36, 1] },
        },
      };

  const characters = WORD.split("");

  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="visible"
      variants={container}
      role="img"
      aria-label={WORD}
    >
      {characters.map((char, index) => {
        const isSpace = char === " ";
        return (
          <motion.span
            key={index}
            variants={letter}
            aria-hidden="true"
            className={isSpace ? "inline-block w-3 sm:w-4" : "inline-block"}
          >
            {isSpace ? " " : char}
          </motion.span>
        );
      })}
    </motion.div>
  );
}
