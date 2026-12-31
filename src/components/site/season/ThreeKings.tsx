"use client";

import { darkHeroBottom, random, useCanvasEffect, type Frame } from "./canvas";

/**
 * Cabalgata de Reyes: tres camellos con sus Reyes cruzan despacio por la parte de
 * abajo, guiados por la estrella con su cola de polvo dorado. Dibujados a mano en
 * el lienzo (patas que caminan de verdad, capas que ondean, regalos en la mano).
 * Sobre la portada oscura se ven dorados, como una figura iluminada; sobre fondo
 * claro, en silueta oscura con detalles de color.
 */

type Palette = { body: string; crown: string; trim: string; star: string; dust: string };
const DAY: Palette = { body: "#25213a", crown: "#e2a02c", trim: "#f3c969", star: "#f0b432", dust: "#e9a92a" };
const NIGHT: Palette = { body: "#e9c78a", crown: "#fff2c8", trim: "#fff7df", star: "#ffe7a3", dust: "#ffd98a" };

// Manto de cada Rey con los colores de la marca.
const KINGS = [
  { blanket: "#ff6b4a", crown: 0, gift: "box" as const },
  { blanket: "#2dd4bf", crown: 1, gift: "jar" as const },
  { blanket: "#6366f1", crown: 2, gift: "chest" as const },
];

type Dust = { x: number; y: number; vx: number; vy: number; life: number; size: number };

function leg(ctx: CanvasRenderingContext2D, hipX: number, hipY: number, swing: number, bend: number) {
  const kneeX = hipX + Math.sin(swing) * 21;
  const kneeY = hipY + Math.cos(swing) * 21;
  const footX = kneeX + Math.sin(swing - bend) * 22;
  const footY = Math.min(kneeY + Math.cos(swing - bend) * 22, 0);
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeX, kneeY);
  ctx.lineTo(footX, footY);
  ctx.stroke();
  // Pezuña.
  ctx.beginPath();
  ctx.ellipse(footX - 1.5, footY - 1, 4, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
}

function camelWithKing(ctx: CanvasRenderingContext2D, phase: number, palette: Palette, king: (typeof KINGS)[number], time: number) {
  const bob = Math.sin(phase * 2) * 1.6;
  ctx.fillStyle = palette.body;
  ctx.strokeStyle = palette.body;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Patas del lado de atrás (un poco más apagadas para dar profundidad).
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 5.5;
  leg(ctx, -20, -42 + bob, Math.sin(phase + Math.PI) * 0.38, Math.max(0, Math.sin(phase + Math.PI + 1.4)) * 0.7);
  leg(ctx, 30, -44 + bob, Math.sin(phase + Math.PI) * 0.34, Math.max(0, Math.sin(phase + Math.PI + 1.4)) * 0.6);
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(0, bob);

  // Cuerpo con la joroba.
  ctx.beginPath();
  ctx.moveTo(-30, -56);
  ctx.bezierCurveTo(-24, -76, -6, -92, 6, -91);
  ctx.bezierCurveTo(22, -90, 34, -74, 42, -60);
  ctx.bezierCurveTo(46, -52, 46, -44, 40, -39);
  ctx.bezierCurveTo(24, -33, -12, -33, -26, -40);
  ctx.closePath();
  ctx.fill();

  // Cola.
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(43, -56);
  ctx.quadraticCurveTo(52, -48 + Math.sin(time / 300) * 2, 49, -36);
  ctx.stroke();

  // Cuello largo en curva y cabeza.
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-24, -58);
  ctx.quadraticCurveTo(-52, -44, -55, -74);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-62, -79, 11, 6.5, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-55, -86, 2, 3.4, 0.4, 0, Math.PI * 2); // oreja
  ctx.fill();

  // Manta de la silla con borde dorado.
  ctx.fillStyle = king.blanket;
  ctx.beginPath();
  ctx.moveTo(-12, -84);
  ctx.quadraticCurveTo(6, -94, 24, -84);
  ctx.lineTo(28, -60);
  ctx.quadraticCurveTo(8, -54, -16, -60);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = palette.trim;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(28, -60);
  ctx.quadraticCurveTo(8, -54, -16, -60);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = palette.trim;
    ctx.beginPath();
    ctx.arc(-12 + i * 9.5, -57.5 + Math.abs(i - 2) * 0.8, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rey: capa que ondea hacia atrás, cuerpo, cabeza, barba y corona.
  ctx.fillStyle = palette.body;
  const wave = Math.sin(time / 260 + king.crown) * 3;
  ctx.beginPath();
  ctx.moveTo(2, -118);
  ctx.quadraticCurveTo(22, -110 + wave, 30 + wave, -88);
  ctx.lineTo(14, -86);
  ctx.closePath();
  ctx.globalAlpha = 0.85;
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.beginPath();
  ctx.moveTo(-6, -88);
  ctx.quadraticCurveTo(-8, -110, 2, -118);
  ctx.quadraticCurveTo(12, -110, 14, -88);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(2, -124, 6, 0, Math.PI * 2);
  ctx.fill();
  if (king.crown !== 1) {
    ctx.beginPath();
    ctx.moveTo(-4, -121);
    ctx.quadraticCurveTo(-2, -112, 3, -114);
    ctx.quadraticCurveTo(0, -118, -1, -121);
    ctx.fill();
  }

  // Brazo con el regalo hacia delante.
  ctx.strokeStyle = palette.body;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-2, -110);
  ctx.lineTo(-12, -104);
  ctx.stroke();
  ctx.fillStyle = palette.crown;
  if (king.gift === "box") {
    ctx.fillRect(-21, -110, 9, 8);
    ctx.fillStyle = king.blanket;
    ctx.fillRect(-17.5, -110, 2, 8);
  } else if (king.gift === "jar") {
    ctx.beginPath();
    ctx.ellipse(-16, -104, 4.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-18, -112, 4, 3);
  } else {
    ctx.beginPath();
    ctx.moveTo(-22, -102);
    ctx.lineTo(-22, -108);
    ctx.quadraticCurveTo(-16.5, -113, -11, -108);
    ctx.lineTo(-11, -102);
    ctx.closePath();
    ctx.fill();
  }

  // Corona: cada Rey la suya, con un brillo que parpadea.
  ctx.fillStyle = palette.crown;
  ctx.beginPath();
  if (king.crown === 0) {
    ctx.moveTo(-5, -129);
    ctx.lineTo(-6, -138);
    ctx.lineTo(-2, -133);
    ctx.lineTo(2, -140);
    ctx.lineTo(6, -133);
    ctx.lineTo(10, -138);
    ctx.lineTo(9, -129);
  } else if (king.crown === 1) {
    ctx.moveTo(-5, -129);
    ctx.quadraticCurveTo(2, -146, 9, -129);
  } else {
    ctx.moveTo(-5, -129);
    ctx.lineTo(-5, -136);
    ctx.lineTo(9, -136);
    ctx.lineTo(9, -129);
    ctx.moveTo(-2, -136);
    ctx.lineTo(2, -142);
    ctx.lineTo(6, -136);
  }
  ctx.closePath();
  ctx.fill();
  const glint = 0.5 + 0.5 * Math.sin(time / 220 + king.crown * 2);
  ctx.globalAlpha = glint;
  ctx.fillStyle = palette.trim;
  ctx.beginPath();
  ctx.arc(2, -134, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.restore();

  // Patas del lado de delante.
  ctx.fillStyle = palette.body;
  ctx.strokeStyle = palette.body;
  ctx.lineWidth = 5.5;
  leg(ctx, -26, -42 + bob, Math.sin(phase) * 0.38, Math.max(0, Math.sin(phase + 1.4)) * 0.7);
  leg(ctx, 24, -44 + bob, Math.sin(phase) * 0.34, Math.max(0, Math.sin(phase + 1.4)) * 0.6);
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, palette: Palette, time: number, light: boolean) {
  const pulse = 1 + Math.sin(time / 380) * 0.08;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 4 * pulse);
  glow.addColorStop(0, light ? "rgba(255,240,200,0.9)" : "rgba(240,180,50,0.45)");
  glow.addColorStop(0.25, light ? "rgba(255,215,140,0.35)" : "rgba(240,180,50,0.14)");
  glow.addColorStop(1, "rgba(240,180,50,0)");
  ctx.globalCompositeOperation = light ? "lighter" : "source-over";
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius * 4 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Estrella de ocho puntas: cuatro largas y cuatro cortas.
  ctx.fillStyle = light ? "#fffaf0" : palette.star;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI / 8) * i - Math.PI / 2;
    const r = i % 4 === 0 ? radius * 2.2 * pulse : i % 2 === 0 ? radius * 1.1 : radius * 0.32;
    ctx.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
}

export function ThreeKings() {
  const ref = useCanvasEffect(() => {
    const dust: Dust[] = [];
    let start = -1;

    return ({ ctx, width, height, dt, time }: Frame) => {
      const scale = width < 640 ? 0.62 : 0.85;
      const spacing = 175 * scale;
      const caravanLength = spacing * 2 + 120 * scale;
      const travel = width + caravanLength + 260;
      const duration = width < 640 ? 26000 : 38000; // ms en cruzar
      if (start < 0) start = time;
      const elapsed = (time - start) % (duration + 3500);
      const progress = Math.min(elapsed / duration, 1);
      const leadX = width + 80 - progress * travel;
      const ground = height - 6;
      const light = darkHeroBottom() > ground - 40;
      const palette = light ? NIGHT : DAY;
      const phase = time / 210;

      // Estrella que guía, delante y por encima de la caravana.
      const starX = leadX - 110 * scale;
      const starY = ground - 230 * scale + Math.sin(time / 900) * 6;
      if (progress < 1) {
        for (let i = 0; i < 2; i++) {
          if (Math.random() < 0.55 * dt) {
            dust.push({
              x: starX + random(-4, 4),
              y: starY + random(-4, 4),
              vx: random(0.6, 1.6),
              vy: random(-0.25, 0.35),
              life: 1,
              size: random(0.8, 2.2),
            });
          }
        }
      }

      // Cola de polvo dorado.
      ctx.globalCompositeOperation = light ? "lighter" : "source-over";
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i];
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy += 0.006 * dt;
        d.vx *= Math.pow(0.992, dt);
        d.life -= 0.0085 * dt;
        if (d.life <= 0) {
          dust.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = d.life * (Math.random() < 0.12 ? 0.3 : 1) * (light ? 0.95 : 0.8);
        ctx.fillStyle = palette.dust;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size * (0.5 + d.life * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      if (progress < 1) star(ctx, starX, starY, 6.5 * (scale + 0.2), palette, time, light);

      // Los tres camellos, cada uno con su paso.
      KINGS.forEach((king, index) => {
        const x = leadX + index * spacing;
        if (x < -150 || x > width + 150) return;
        ctx.save();
        ctx.translate(x, ground);
        ctx.scale(scale, scale);
        // Halo suave: de noche parecen figuras iluminadas; de día se separan del fondo (también sobre tarjetas oscuras).
        ctx.shadowColor = light ? "rgba(255, 200, 120, 0.55)" : "rgba(255, 255, 255, 0.85)";
        ctx.shadowBlur = light ? 14 : 5;
        camelWithKing(ctx, phase + index * 1.7, palette, king, time);
        ctx.restore();
      });
    };
  });

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}
