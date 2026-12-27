"use client";

import type { ReactNode } from "react";
import { SELECT_PLAN_EVENT } from "@/data/pricing";

/**
 * Botón de un pack de precios: baja al formulario de contacto (#contacto) y
 * deja ese pack elegido en "¿Qué te interesa?".
 */
export function PlanButton({ planId, className, children }: { planId: string; className?: string; children: ReactNode }) {
  return (
    <a
      href="#contacto"
      onClick={() => window.dispatchEvent(new CustomEvent(SELECT_PLAN_EVENT, { detail: planId }))}
      className={className}
    >
      {children}
    </a>
  );
}
