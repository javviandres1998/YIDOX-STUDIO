"use client";

import type { ReactNode } from "react";
import type { EffectId } from "@/lib/seasons";
import { Bats } from "@/components/site/season/Bats";
import { Fireworks } from "@/components/site/season/Fireworks";
import { Hearts } from "@/components/site/season/Hearts";
import { Roses } from "@/components/site/season/Roses";
import { Sale } from "@/components/site/season/Sale";
import { Snow } from "@/components/site/season/Snow";
import { ThreeKings } from "@/components/site/season/ThreeKings";

/** Cada fecha especial con su efecto, dibujado en un lienzo (ver `season/`). */
const RENDERERS: Record<EffectId, (newYear: string) => ReactNode> = {
  nieve: () => <Snow />,
  porcentajes: () => <Sale />,
  corazones: () => <Hearts />,
  rosas: () => <Roses />,
  murcielagos: () => <Bats />,
  fuegos: (newYear) => <Fireworks newYear={newYear} />,
  reyes: () => <ThreeKings />,
};

/** Capa decorativa a pantalla completa: no se puede pulsar ni tapa nada. */
/** `newYear`: texto con {year} que escriben los fuegos de Nochevieja («¡Feliz {year}!»). */
export function SeasonEffect({ effect, newYear = "¡Feliz {year}!" }: { effect: EffectId; newYear?: string }) {
  const render = RENDERERS[effect];
  if (!render) return null;
  return (
    <div aria-hidden="true" className="yx-no-print pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {render(newYear)}
    </div>
  );
}
