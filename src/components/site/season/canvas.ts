"use client";

import { useEffect, useRef } from "react";

/** Estado del lienzo que recibe cada fotograma. */
export type Frame = {
  ctx: CanvasRenderingContext2D;
  /** Ancho y alto de la ventana en píxeles CSS. */
  width: number;
  height: number;
  /** Fotogramas transcurridos desde el anterior (1 = 60 fps). Limitado para que no salte tras una pausa. */
  dt: number;
  /** Milisegundos desde que empezó el efecto. */
  time: number;
};

/**
 * Lienzo a pantalla completa con un bucle de animación. `setup` se llama una vez
 * y devuelve la función que pinta cada fotograma. Se pausa con la pestaña oculta
 * y limita la densidad de píxeles a 2 para no cargar los móviles.
 */
export function useCanvasEffect(setup: () => (frame: Frame) => void) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = setup();
    let raf = 0;
    let last = performance.now();
    const start = last;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / (1000 / 60), 3);
      last = now;
      if (document.hidden) return;
      ctx.clearRect(0, 0, width, height);
      draw({ ctx, width, height, dt, time: now - start });
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
    // `setup` se pasa una sola vez al montar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return ref;
}

export const random = (min: number, max: number) => min + Math.random() * (max - min);
export const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

/** Parte inferior de la portada oscura (0 si la página no la tiene o ya no se ve). */
export function darkHeroBottom() {
  const hero = document.getElementById("inicio");
  if (!hero || !hero.className.includes("bg-[#0d0d14]")) return 0;
  return Math.max(hero.getBoundingClientRect().bottom, 0);
}
