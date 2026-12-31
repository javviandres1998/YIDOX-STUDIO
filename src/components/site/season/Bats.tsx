"use client";

import { darkHeroBottom, random, useCanvasEffect, type Frame } from "./canvas";

/**
 * Halloween: murciélagos que baten las alas de verdad y vuelan dando bandazos por
 * la parte de arriba, con una luna llena que asoma en la portada oscura.
 */

type Bat = { x: number; y: number; vx: number; vy: number; size: number; flap: number; flapSpeed: number; turn: number; depth: number };

function bat(ctx: CanvasRenderingContext2D, s: number, flap: number) {
  const wing = Math.sin(flap); // -1 alas abajo … 1 alas arriba
  const tipY = -wing * s * 0.9;
  const midY = -wing * s * 0.35;
  ctx.beginPath();
  // Ala izquierda con su borde festoneado.
  ctx.moveTo(-s * 0.18, -s * 0.05);
  ctx.quadraticCurveTo(-s * 0.6, midY - s * 0.35, -s * 1.2, tipY);
  ctx.quadraticCurveTo(-s * 1.05, tipY * 0.6 + s * 0.2, -s * 0.95, midY + s * 0.28);
  ctx.quadraticCurveTo(-s * 0.75, midY * 0.5 + s * 0.1, -s * 0.62, midY * 0.6 + s * 0.32);
  ctx.quadraticCurveTo(-s * 0.42, s * 0.12, -s * 0.2, s * 0.22);
  // Cuerpo y orejas.
  ctx.quadraticCurveTo(0, s * 0.42, s * 0.2, s * 0.22);
  // Ala derecha.
  ctx.quadraticCurveTo(s * 0.42, s * 0.12, s * 0.62, midY * 0.6 + s * 0.32);
  ctx.quadraticCurveTo(s * 0.75, midY * 0.5 + s * 0.1, s * 0.95, midY + s * 0.28);
  ctx.quadraticCurveTo(s * 1.05, tipY * 0.6 + s * 0.2, s * 1.2, tipY);
  ctx.quadraticCurveTo(s * 0.6, midY - s * 0.35, s * 0.18, -s * 0.05);
  ctx.lineTo(s * 0.16, -s * 0.32);
  ctx.lineTo(s * 0.06, -s * 0.16);
  ctx.lineTo(-s * 0.06, -s * 0.16);
  ctx.lineTo(-s * 0.16, -s * 0.32);
  ctx.closePath();
  ctx.fill();
}

export function Bats() {
  const ref = useCanvasEffect(() => {
    const bats: Bat[] = [];
    const make = (width: number, height: number): Bat => {
      const fromLeft = Math.random() < 0.5;
      const depth = Math.random();
      return {
        x: fromLeft ? -40 : width + 40,
        y: random(height * 0.05, height * 0.5),
        vx: (fromLeft ? 1 : -1) * (1.1 + depth * 1.6),
        vy: random(-0.3, 0.3),
        size: 10 + depth * 14,
        flap: random(0, Math.PI * 2),
        flapSpeed: 0.32 + random(0, 0.12),
        turn: random(0, 1000),
        depth,
      };
    };

    return ({ ctx, width, height, dt, time }: Frame) => {
      const darkUntil = darkHeroBottom();
      // Luna llena en el hueco entre el titular y la demo (solo en ordenador, con la portada a la vista).
      if (width >= 1024 && darkUntil > height * 0.3) {
        const mx = width / 2 + Math.min(width, 1152) * 0.04;
        const my = 150 - (window.scrollY || 0) * 0.5;
        const r = 26;
        const halo = ctx.createRadialGradient(mx, my, r * 0.8, mx, my, r * 4);
        halo.addColorStop(0, "rgba(255, 214, 150, 0.22)");
        halo.addColorStop(1, "rgba(255, 214, 150, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(mx, my, r * 4, 0, Math.PI * 2);
        ctx.fill();
        const disc = ctx.createRadialGradient(mx - r * 0.3, my - r * 0.3, r * 0.1, mx, my, r);
        disc.addColorStop(0, "#fff3d6");
        disc.addColorStop(1, "#f2c879");
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = disc;
        ctx.beginPath();
        ctx.arc(mx, my, r, 0, Math.PI * 2);
        ctx.fill();
        // Cráteres.
        ctx.fillStyle = "rgba(200, 150, 80, 0.25)";
        for (const [cx, cy, cr] of [[-0.3, -0.1, 0.18], [0.25, 0.25, 0.13], [0.1, -0.35, 0.1]]) {
          ctx.beginPath();
          ctx.arc(mx + cx * r, my + cy * r, cr * r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      const target = width < 640 ? 6 : 10;
      if (bats.length < target && Math.random() < 0.02 * dt) bats.push(make(width, height));

      for (let i = bats.length - 1; i >= 0; i--) {
        const b = bats[i];
        b.turn -= dt;
        if (b.turn < 0) {
          // Bandazo: cambia de altura de golpe, como un murciélago cazando.
          b.vy = random(-1.4, 1.4);
          b.turn = random(25, 90);
        }
        b.vy *= Math.pow(0.97, dt);
        b.x += b.vx * dt;
        b.y += (b.vy + Math.sin(time / 300 + i) * 0.4) * dt;
        b.flap += b.flapSpeed * dt;
        if (b.x < -80 || b.x > width + 80) {
          bats.splice(i, 1);
          continue;
        }
        const onDark = b.y < darkUntil;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.vy * 0.15);
        ctx.globalAlpha = 0.7 + b.depth * 0.3;
        ctx.fillStyle = onDark ? "#08070d" : "#2a2238";
        if (onDark) {
          ctx.shadowColor = "rgba(255, 170, 90, 0.55)";
          ctx.shadowBlur = 8;
        }
        bat(ctx, b.size, b.flap);
        ctx.restore();
      }
    };
  });

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}
