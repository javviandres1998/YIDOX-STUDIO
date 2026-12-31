"use client";

import { darkHeroBottom, random, useCanvasEffect, type Frame } from "./canvas";

/**
 * Nieve con profundidad: tres capas (copos lejanos pequeños y lentos, cercanos
 * grandes y rápidos), viento que cambia poco a poco y balanceo de cada copo. Los
 * copos más cercanos son cristales de seis brazos que giran despacio. Sobre la
 * portada oscura, blancos; sobre fondo claro, azul hielo con un borde suave.
 */

type Flake = {
  x: number;
  y: number;
  depth: number; // 0 lejos … 1 cerca
  size: number;
  speed: number;
  swayPhase: number;
  swaySpeed: number;
  rotation: number;
  spin: number;
  crystal: boolean;
};

function crystal(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  for (let arm = 0; arm < 6; arm++) {
    ctx.rotate(Math.PI / 3);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -size);
    // Ramitas de cada brazo.
    ctx.moveTo(0, -size * 0.45);
    ctx.lineTo(-size * 0.28, -size * 0.68);
    ctx.moveTo(0, -size * 0.45);
    ctx.lineTo(size * 0.28, -size * 0.68);
    ctx.moveTo(0, -size * 0.72);
    ctx.lineTo(-size * 0.17, -size * 0.88);
    ctx.moveTo(0, -size * 0.72);
    ctx.lineTo(size * 0.17, -size * 0.88);
  }
  ctx.stroke();
}

export function Snow() {
  const ref = useCanvasEffect(() => {
    const flakes: Flake[] = [];
    let wind = 0;
    let windTarget = 0;
    let nextGust = 0;

    const make = (width: number, height: number, anywhere: boolean): Flake => {
      const depth = Math.random() ** 1.6; // más copos lejanos que cercanos
      return {
        x: random(-40, width + 40),
        y: anywhere ? random(-20, height) : random(-60, -10),
        depth,
        size: 1.2 + depth * 4.2,
        speed: 0.35 + depth * 1.25,
        swayPhase: random(0, Math.PI * 2),
        swaySpeed: random(0.008, 0.02),
        rotation: random(0, Math.PI),
        spin: random(-0.01, 0.01),
        crystal: depth > 0.72 && Math.random() < 0.7,
      };
    };

    return ({ ctx, width, height, dt, time }: Frame) => {
      const target = Math.round(Math.min(width * height / 9500, 150));
      while (flakes.length < target) flakes.push(make(width, height, flakes.length < target * 0.9 && time < 100));

      // Ráfagas de viento suaves.
      if (time > nextGust) {
        windTarget = random(-0.6, 0.9);
        nextGust = time + random(3000, 7000);
      }
      wind += (windTarget - wind) * 0.004 * dt;
      const darkUntil = darkHeroBottom();

      for (const f of flakes) {
        f.swayPhase += f.swaySpeed * dt;
        f.y += f.speed * dt;
        f.x += (wind * (0.4 + f.depth) + Math.sin(f.swayPhase) * 0.45 * (0.5 + f.depth)) * dt;
        f.rotation += f.spin * dt;
        if (f.y > height + 20 || f.x < -60 || f.x > width + 60) Object.assign(f, make(width, height, false));

        const onDark = f.y < darkUntil;
        const alpha = 0.35 + f.depth * 0.6;
        ctx.save();
        ctx.translate(f.x, f.y);
        if (f.crystal) {
          ctx.rotate(f.rotation);
          ctx.globalAlpha = alpha;
          ctx.lineCap = "round";
          if (!onDark) {
            // Borde blanco para que el cristal azul se lea sobre cualquier fondo.
            ctx.strokeStyle = "rgba(255,255,255,0.9)";
            ctx.lineWidth = 2.6;
            crystal(ctx, f.size * 2.1);
          }
          ctx.strokeStyle = onDark ? "#ffffff" : "#8fb3ee";
          ctx.lineWidth = 1.2;
          crystal(ctx, f.size * 2.1);
        } else {
          const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, f.size);
          if (onDark) {
            glow.addColorStop(0, `rgba(255,255,255,${alpha})`);
            glow.addColorStop(1, "rgba(255,255,255,0)");
          } else {
            glow.addColorStop(0, `rgba(150,180,235,${alpha})`);
            glow.addColorStop(0.55, `rgba(185,205,245,${alpha * 0.8})`);
            glow.addColorStop(1, "rgba(185,205,245,0)");
          }
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 0, f.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };
  });

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}
