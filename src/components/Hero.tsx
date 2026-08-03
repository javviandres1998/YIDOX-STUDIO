"use client";

import { motion, useReducedMotion } from "framer-motion";
import { HeroWordmarkReveal, heroWordmarkDuration } from "@/components/HeroWordmarkReveal";
import { siteConfig } from "@/lib/site-config";

export function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const contentDelay = heroWordmarkDuration(Boolean(prefersReducedMotion)) + 0.15;

  return (
    <section
      id="inicio"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-brand-ink px-6 pb-20 pt-32 text-brand-paper"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center text-center">
        <HeroWordmarkReveal className="font-heading text-4xl font-medium tracking-[0.2em] text-brand-paper sm:text-5xl md:text-6xl" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: contentDelay, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 flex flex-col items-center"
        >
          <p className="font-heading text-xs font-medium uppercase tracking-[0.3em] text-brand-accent sm:text-sm">
            Agencia de inteligencia artificial para empresas
          </p>

          <h1 className="mt-6 max-w-3xl text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl md:text-5xl">
            Inteligencia artificial que trabaja mientras tu equipo se centra en crecer
          </h1>

          <p className="mt-6 max-w-2xl text-pretty text-base text-gray-300 sm:text-lg">
            Diseñamos agentes de IA y automatizaciones con n8n que se encargan del trabajo
            repetitivo de tu empresa —leads, emails, reportes, soporte— para que tu equipo
            dedique el tiempo a lo que de verdad importa.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
            <a
              href={siteConfig.booking.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-full bg-brand-accent px-8 py-3 text-sm font-semibold text-brand-ink transition-colors duration-200 hover:bg-brand-accent-dark"
            >
              Habla con nosotros
            </a>
            <a
              href="#contacto"
              className="inline-flex items-center justify-center rounded-full border border-white/25 px-8 py-3 text-sm font-semibold text-brand-paper transition-colors duration-200 hover:border-brand-accent hover:text-brand-accent"
            >
              Solicita una automatización
            </a>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: contentDelay + 0.4 }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs uppercase tracking-[0.3em] text-gray-500 sm:flex"
        aria-hidden="true"
      >
        <span>Descubre más</span>
        <span className="h-8 w-px bg-gray-600" />
      </motion.div>
    </section>
  );
}
