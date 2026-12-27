"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { YidoxLogo, yidoxLogoDuration } from "@/components/YidoxLogo";
import { HeroChatDemo } from "@/components/HeroChatDemo";
import { formatEuros, pricingPlans } from "@/data/pricing";
import { siteConfig } from "@/lib/site-config";

export function Hero() {
  const prefersReducedMotion = useReducedMotion();
  // El texto entra a mitad de la animación del logo: el mensaje no debe esperar.
  const contentDelay = yidoxLogoDuration(Boolean(prefersReducedMotion)) * 0.5;
  const [web, webCrm] = pricingPlans;

  const fadeUp = (delay: number) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section
      id="inicio"
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-brand-surface px-6 pb-16 pt-24 sm:pb-20 sm:pt-28"
    >
      {/* Halos suaves con los tres colores de la marca */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-brand-coral/15 blur-3xl" />
        <div className="absolute -right-40 top-10 h-[34rem] w-[34rem] rounded-full bg-brand-teal/15 blur-3xl" />
        <div className="absolute -bottom-56 left-1/2 h-[34rem] w-[46rem] -translate-x-1/2 rounded-full bg-brand-indigo/15 blur-3xl" />
      </div>

      <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <div id="hero-logo" className="w-full">
            <YidoxLogo animated variant="light" className="mx-auto w-full max-w-[15rem] sm:max-w-xs lg:mx-0" />
          </div>

          <motion.div {...fadeUp(contentDelay)} className="mt-8 flex flex-col items-center lg:items-start">
            <p className="font-heading text-[11px] font-medium uppercase tracking-[0.3em] text-brand-muted sm:text-xs">
              Agencia de inteligencia artificial para empresas
            </p>

            <h1 className="mt-5 text-balance font-heading text-4xl font-medium leading-[1.08] tracking-tight sm:text-5xl xl:text-6xl">
              Tu competencia ya contesta en segundos.{" "}
              <span className="whitespace-nowrap text-brand-accent">¿Y tú?</span>
            </h1>

            <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">
              Creamos tu web, tu CRM y automatizaciones con IA que responden a cada cliente al momento,
              reservan sus citas y hacen el seguimiento. A cualquier hora, sin que tú estés pendiente.
            </p>

            <div className="mt-9 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:gap-4">
              <a
                href={siteConfig.booking.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center rounded-full bg-brand-accent px-8 py-3.5 text-sm font-semibold text-brand-ink shadow-lg shadow-brand-coral/25 transition-colors duration-200 hover:bg-brand-accent-dark sm:w-auto"
              >
                Habla con nosotros
              </a>
              <Link
                href="/#precios"
                className="inline-flex w-full items-center justify-center rounded-full border border-black/20 bg-brand-surface/60 px-8 py-3.5 text-sm font-semibold text-brand-ink transition-colors duration-200 hover:border-brand-indigo-deep hover:text-brand-indigo-deep sm:w-auto"
              >
                Ver precios
              </Link>
            </div>

            <p className="mt-5 text-sm text-brand-muted">
              Webs desde <span className="font-semibold text-brand-ink">{formatEuros(web.priceFrom)}</span> · Web + CRM desde{" "}
              <span className="font-semibold text-brand-ink">{formatEuros(webCrm.priceFrom)}</span>
            </p>
          </motion.div>
        </div>

        <motion.div {...fadeUp(contentDelay + 0.2)} className="flex flex-col items-center gap-5">
          <HeroChatDemo />
          <a
            href="#como-funciona"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-brand-ink"
          >
            Mira cómo funciona por dentro
            <motion.span
              aria-hidden="true"
              animate={prefersReducedMotion ? undefined : { y: [0, 4, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
              className="inline-block text-brand-accent"
            >
              ↓
            </motion.span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
