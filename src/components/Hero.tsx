"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { HeroChatDemo } from "@/components/HeroChatDemo";
import { localePath, type Locale } from "@/i18n/config";
import type { UiText } from "@/i18n/ui";

type HeroProps = {
  lang: Locale;
  t: UiText["hero"];
  talkToUs: string;
  chat: UiText["heroChat"];
};

/**
 * Portada oscura: titular, dos botones y la demo del chat. Sin precios ni casos
 * (los casos se ven dentro de la web). Las luces de color son degradados radiales,
 * nunca filter: blur (Safari en iPhone pintaba recuadros blancos al volver arriba).
 */
export function Hero({ lang, t, talkToUs, chat }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-[#0d0d14] px-6 pb-16 pt-28 text-white sm:pb-20 sm:pt-32 lg:flex lg:min-h-[100svh] lg:items-center lg:pb-24"
    >
      {/* Luces con los tres colores de la marca. */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          backgroundImage: [
            "radial-gradient(circle 34rem at 8% 12%, rgb(255 107 74 / 0.22), rgb(255 107 74 / 0) 100%)",
            "radial-gradient(circle 32rem at 92% 38%, rgb(45 212 191 / 0.16), rgb(45 212 191 / 0) 100%)",
            "radial-gradient(ellipse 46rem 28rem at 55% 112%, rgb(99 102 241 / 0.30), rgb(99 102 241 / 0) 100%)",
          ].join(", "),
        }}
      />
      {/* Rejilla de puntos muy suave que se desvanece hacia los bordes. */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        aria-hidden="true"
        style={{
          backgroundImage: "radial-gradient(rgb(255 255 255 / 0.07) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 40%, black, transparent)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 40%, black, transparent)",
        }}
      />

      <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
        {/* Sin fundido: el texto se ve desde el primer momento (es lo primero que mide Google en el móvil). */}
        <div className="yx-hero-rise flex flex-col items-center text-center lg:items-start lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/80">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-teal" aria-hidden="true" />
            {t.eyebrow}
          </p>

          <h1 className="mt-6 text-balance font-heading text-[2.15rem] font-medium leading-[1.08] tracking-tight sm:text-5xl xl:text-[3.6rem]">
            {t.title}{" "}
            <span className="bg-gradient-to-r from-[#FF8A70] via-[#FF6B4A] to-[#A5A7FF] bg-clip-text text-transparent">
              {t.titleAccent}
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-white/70 sm:text-lg">{t.lead}</p>

          <div className="mt-9 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:gap-4">
            <a
              href={localePath(lang, "/reservar")}
              className="inline-flex w-full items-center justify-center rounded-full bg-brand-accent px-8 py-3.5 text-sm font-semibold text-brand-ink shadow-lg shadow-brand-coral/30 transition-colors duration-200 hover:bg-[#ff8466] sm:w-auto"
            >
              {talkToUs}
            </a>
            <Link
              href={localePath(lang, "/que-necesito")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/25 px-8 py-3.5 text-sm font-semibold text-white transition-colors duration-200 hover:border-white/60 hover:bg-white/5 sm:w-auto"
            >
              {t.quizButton}
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <p className="mt-7 max-w-xl text-pretty text-xs leading-relaxed text-white/50 sm:text-sm">{t.trust}</p>
        </div>

        <div className="flex flex-col items-center gap-5">
          <div className="mx-auto w-full max-w-md rounded-[1.75rem] bg-white/5 p-1.5 ring-1 ring-white/10">
            <HeroChatDemo t={chat} />
          </div>
          <a href="#como-funciona" className="inline-flex items-center gap-2 text-sm font-semibold text-white/75 hover:text-white">
            {t.seeInside}
            <motion.span
              aria-hidden="true"
              animate={prefersReducedMotion ? undefined : { y: [0, 4, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
              className="inline-block text-brand-accent"
            >
              ↓
            </motion.span>
          </a>
        </div>
      </div>
    </section>
  );
}
