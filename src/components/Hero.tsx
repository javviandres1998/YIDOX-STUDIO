"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { YidoxLogo, yidoxLogoDuration } from "@/components/YidoxLogo";
import { HeroChatDemo } from "@/components/HeroChatDemo";
import type { PricingPlan } from "@/data/pricing";
import { siteConfig } from "@/lib/site-config";
import { formatPrice, localePath, type Locale } from "@/i18n/config";
import type { UiText } from "@/i18n/ui";

type HeroProps = {
  lang: Locale;
  t: UiText["hero"];
  talkToUs: string;
  chat: UiText["heroChat"];
  plans: PricingPlan[];
};

export function Hero({ lang, t, talkToUs, chat, plans }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  // El texto entra a mitad de la animación del logo: el mensaje no debe esperar.
  const contentDelay = yidoxLogoDuration(Boolean(prefersReducedMotion)) * 0.5;
  const [web, webCrm] = plans;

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
      {/* Halos suaves con los tres colores de la marca. Degradados en vez de manchas con
          filter: blur, que Safari en iPhone pintaba por trozos (recuadros blancos al volver arriba). */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          backgroundImage: [
            "radial-gradient(circle 26rem at 6rem 6rem, rgb(255 107 74 / 0.16), rgb(255 107 74 / 0) 100%)",
            "radial-gradient(circle 28rem at calc(100% - 7rem) 19rem, rgb(45 212 191 / 0.16), rgb(45 212 191 / 0) 100%)",
            "radial-gradient(ellipse 36rem 26rem at 50% calc(100% + 3rem), rgb(99 102 241 / 0.16), rgb(99 102 241 / 0) 100%)",
          ].join(", "),
        }}
      />

      <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <div id="hero-logo" className="w-full">
            <YidoxLogo animated variant="light" className="mx-auto w-full max-w-[15rem] sm:max-w-xs lg:mx-0" />
          </div>

          {/* Sin fundido: el texto se ve desde el primer momento (es lo primero que mide Google al cargar en el móvil). */}
          <div className="yx-hero-rise mt-8 flex flex-col items-center lg:items-start">
            <p className="font-heading text-[11px] font-medium uppercase tracking-[0.3em] text-brand-muted sm:text-xs">
              {t.eyebrow}
            </p>

            <h1 className="mt-5 text-balance font-heading text-4xl font-medium leading-[1.08] tracking-tight sm:text-5xl xl:text-6xl">
              {t.title}{" "}
              <span className="whitespace-nowrap text-brand-accent">{t.titleAccent}</span>
            </h1>

            <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">
              {t.lead}
            </p>

            <div className="mt-9 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:gap-4">
              <a
                href={siteConfig.booking.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center rounded-full bg-brand-accent px-8 py-3.5 text-sm font-semibold text-brand-ink shadow-lg shadow-brand-coral/25 transition-colors duration-200 hover:bg-brand-accent-dark sm:w-auto"
              >
                {talkToUs}
              </a>
              <Link
                href={localePath(lang, "/#precios")}
                className="inline-flex w-full items-center justify-center rounded-full border border-black/20 bg-brand-surface/60 px-8 py-3.5 text-sm font-semibold text-brand-ink transition-colors duration-200 hover:border-brand-indigo-deep hover:text-brand-indigo-deep sm:w-auto"
              >
                {t.seePricing}
              </Link>
            </div>

            <p className="mt-5 text-sm text-brand-muted">
              {t.pricesWeb} <span className="font-semibold text-brand-ink">{formatPrice(web.priceFrom, lang)}</span> · {t.pricesWebCrm}{" "}
              <span className="font-semibold text-brand-ink">{formatPrice(webCrm.priceFrom, lang)}</span>
            </p>
            <Link
              href={localePath(lang, "/que-necesito")}
              className="mt-2 text-sm font-medium text-brand-ink underline decoration-brand-coral decoration-2 underline-offset-4 hover:text-brand-indigo-deep"
            >
              {t.quizLink}
            </Link>
          </div>
        </div>

        <motion.div {...fadeUp(contentDelay + 0.2)} className="flex flex-col items-center gap-5">
          <HeroChatDemo t={chat} />
          <a
            href="#como-funciona"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-brand-ink"
          >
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
        </motion.div>
      </div>
    </section>
  );
}
