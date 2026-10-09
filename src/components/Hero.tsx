"use client";

import { motion, useReducedMotion } from "framer-motion";
import { YidoxLogo, yidoxLogoDuration } from "@/components/YidoxLogo";
import { CtaButtons } from "@/components/CtaButtons";

const PILLARS = [
  { label: "Automatización e IA", dot: "bg-brand-coral" },
  { label: "Páginas web y SEO", dot: "bg-brand-teal" },
  { label: "Software a medida", dot: "bg-brand-indigo" },
];

export function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const contentDelay = yidoxLogoDuration(Boolean(prefersReducedMotion));

  return (
    <section
      id="inicio"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-brand-surface px-6 pb-28 pt-28"
    >
      {/* Halos suaves con los tres colores de la marca */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-brand-coral/15 blur-3xl" />
        <div className="absolute -right-40 top-10 h-[34rem] w-[34rem] rounded-full bg-brand-teal/15 blur-3xl" />
        <div className="absolute -bottom-56 left-1/2 h-[34rem] w-[46rem] -translate-x-1/2 rounded-full bg-brand-indigo/15 blur-3xl" />
      </div>

      <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center text-center">
        {/* El logo real, en grande: es la cabecera de la página. */}
        <div id="hero-logo" className="w-full">
          <YidoxLogo animated variant="light" layout="stacked" className="mx-auto w-full max-w-xs sm:hidden" />
          <YidoxLogo animated variant="light" className="mx-auto hidden w-full max-w-2xl sm:block" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: contentDelay, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 flex flex-col items-center sm:mt-12"
        >
          <p className="font-heading text-xs font-medium uppercase tracking-[0.3em] text-brand-muted sm:text-sm">
            Agencia de inteligencia artificial para empresas
          </p>

          <h1 className="mt-6 max-w-3xl text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl md:text-5xl">
            Automatizamos tu empresa con IA y construimos la web y el software que necesita
          </h1>

          <p className="mt-6 max-w-2xl text-pretty text-base text-brand-muted sm:text-lg">
            Diseñamos agentes de IA y automatizaciones con n8n que se encargan del trabajo
            repetitivo —leads, citas, emails, informes—. Y, cuando hace falta, la página web,
            el CRM o la aplicación a medida donde todo eso funciona.
          </p>

          <ul className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {PILLARS.map((pillar) => (
              <li key={pillar.label}>
                <a
                  href="#servicios"
                  className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-brand-surface/70 px-4 py-2 text-sm text-brand-ink transition-colors duration-200 hover:border-black/30"
                >
                  <span className={`h-2 w-2 rounded-full ${pillar.dot}`} aria-hidden="true" />
                  {pillar.label}
                </a>
              </li>
            ))}
          </ul>

          <CtaButtons variant="light" className="mt-10" />
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: contentDelay + 0.4 }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-xs uppercase tracking-[0.3em] text-brand-muted lg:[@media(min-height:960px)]:flex"
        aria-hidden="true"
      >
        <span>Descubre más</span>
        <span className="h-8 w-px bg-black/20" />
      </motion.div>
    </section>
  );
}
