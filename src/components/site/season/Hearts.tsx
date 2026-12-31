"use client";

import { darkHeroBottom, pick, random, useCanvasEffect, type Frame } from "./canvas";

/**
 * San Valentín: corazones con volumen (degradado y brillo) que suben despacio como
 * globos, se balancean y laten de vez en cuando. Los lejanos, pequeños y translúcidos.
 */

type Heart = { x: number; y: number; size: number; speed: number; phase: number; tilt: number; color: [string, string]; depth: number; beat: number };

const COLORS: [string, string][] = [
  ["#ff8a8a", "#e11d48"],
  ["#ffa3b8", "#f43f5e"],
  ["#ff9a7a", "#ff6b4a"],
  ["#ffc2d1", "#fb7185"],
];

function heartPath(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s * 0.05, s * 0.3, -s, -s * 0.1, -s * 0.55, -s * 0.55);
  ctx.bezierCurveTo(-s * 0.25, -s * 0.85, 0, -s * 0.6, 0, -s * 0.35);
  ctx.bezierCurveTo(0, -s * 0.6, s * 0.25, -s * 0.85, s * 0.55, -s * 0.55);
  ctx.bezierCurveTo(s, -s * 0.1, s * 0.05, s * 0.3, 0, s * 0.35);
  ctx.closePath();
}

export function Hearts() {
  const ref = useCanvasEffect(() => {
    const hearts: Heart[] = [];
    const make = (width: number, height: number, anywhere: boolean): Heart => {
      const depth = Math.random() ** 1.3;
      return {
        x: random(0, width),
        y: anywhere ? random(0, height) : height + random(20, 80),
        size: 9 + depth * 20,
        speed: 0.35 + depth * 0.7,
        phase: random(0, Math.PI * 2),
        tilt: random(-0.3, 0.3),
        color: pick(COLORS),
        depth,
        beat: random(0, 400),
      };
    };

    return ({ ctx, width, height, dt, time }: Frame) => {
      const target = width < 640 ? 14 : 24;
      while (hearts.length < target) hearts.push(make(width, height, time < 100));
      const darkUntil = darkHeroBottom();

      for (const h of hearts) {
        h.phase += 0.012 * dt;
        h.y -= h.speed * dt;
        h.x += Math.sin(h.phase) * 0.5 * dt;
        h.beat -= dt;
        if (h.beat < -30) h.beat = random(240, 520);
        if (h.y < -40) Object.assign(h, make(width, height, false));

        // Latido: dos pulsos rápidos.
        const t = -h.beat;
        const pulse = t > 0 && t < 30 ? 1 + Math.sin((t / 30) * Math.PI * 2) ** 2 * 0.12 : 1;
        const s = h.size * pulse;
        const onDark = h.y < darkUntil;

        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(h.tilt + Math.sin(h.phase * 0.8) * 0.18);
        ctx.globalAlpha = 0.45 + h.depth * 0.5;
        if (onDark) {
          ctx.shadowColor = "rgba(255, 80, 110, 0.6)";
          ctx.shadowBlur = 16;
        }
        const fill = ctx.createRadialGradient(-s * 0.3, -s * 0.4, s * 0.05, 0, 0, s * 1.1);
        fill.addColorStop(0, h.color[0]);
        fill.addColorStop(1, h.color[1]);
        ctx.fillStyle = fill;
        heartPath(ctx, s);
        ctx.fill();
        ctx.shadowBlur = 0;
        // Brillo.
        ctx.globalAlpha *= 0.55;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(-s * 0.42, -s * 0.42, s * 0.14, s * 0.08, -0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };
  });

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}
