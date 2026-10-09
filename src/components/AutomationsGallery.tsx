"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Eyebrow } from "@/components/Eyebrow";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { JsonLd } from "@/components/JsonLd";
import { automations } from "@/data/automations";
import { buildServiceJsonLd } from "@/lib/jsonld";

const DOTS = ["bg-brand-coral", "bg-brand-teal", "bg-brand-indigo"];

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
      <path d="M6 6 L18 18 M18 6 L6 18" />
    </svg>
  );
}

export function AutomationsGallery() {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const openAutomation = automations.find((automation) => automation.slug === openSlug) ?? null;

  // Cerrar con Escape y bloquear el scroll de fondo mientras el lightbox está abierto.
  useEffect(() => {
    if (!openAutomation) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenSlug(null);
    };

    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [openAutomation]);

  return (
    <section id="automatizaciones" className="bg-brand-paper px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <RevealOnScroll>
          <Eyebrow>Automatizaciones con n8n</Eyebrow>
          <h2 className="mt-4 max-w-2xl text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
            Casos reales de automatizaciones construidas por Yidox Studio
          </h2>
          <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">
            n8n es la herramienta que usamos para conectar tus aplicaciones y automatizar
            procesos completos, sin depender de desarrollos a medida ni de licencias caras.
            Estos son flujos reales que hemos construido para negocios como el tuyo — cada
            proyecto se diseña a medida de tu operativa.
          </p>
        </RevealOnScroll>

        <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-2">
          {automations.map((automation, index) => (
            <RevealOnScroll key={automation.slug} delay={(index % 2) * 0.08}>
              <article
                id={`automatizaciones-${automation.slug}`}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-brand-surface"
              >
                <JsonLd data={buildServiceJsonLd(automation)} />

                <button
                  type="button"
                  onClick={() => setOpenSlug(automation.slug)}
                  className="relative block h-64 w-full cursor-zoom-in border-b border-black/10 bg-brand-paper p-3 sm:h-80 sm:p-4"
                  aria-label={`Ver captura completa: ${automation.imageAlt}`}
                >
                  <Image
                    src={automation.imagePath}
                    alt={automation.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-contain"
                    loading="lazy"
                  />
                </button>

                <div className="flex flex-1 flex-col gap-4 p-6 sm:p-8">
                  <h3 className="font-heading text-xl font-medium leading-snug">{automation.title}</h3>
                  <p className="text-sm leading-relaxed text-brand-muted">{automation.description}</p>

                  <ul className="mt-2 flex flex-col gap-2">
                    {automation.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2 text-sm text-brand-ink">
                        <span
                          className={`mt-2 h-1.5 w-1.5 flex-none rounded-full ${DOTS[index % DOTS.length]}`}
                          aria-hidden="true"
                        />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </div>

      {openAutomation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-paper/95 p-4 backdrop-blur-sm sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={openAutomation.imageAlt}
          onClick={() => setOpenSlug(null)}
        >
          <button
            type="button"
            onClick={() => setOpenSlug(null)}
            aria-label="Cerrar"
            className="fixed right-4 top-4 z-[60] flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-brand-surface text-brand-ink transition-colors hover:bg-brand-mist sm:right-6 sm:top-6"
          >
            <CloseIcon />
          </button>

          <div
            className="relative h-[85vh] w-[92vw] max-w-5xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={openAutomation.imagePath}
              alt={openAutomation.imageAlt}
              fill
              sizes="92vw"
              className="object-contain"
              priority
            />
          </div>
        </div>
      )}
    </section>
  );
}
