"use client";

import { darkHeroBottom, pick, random, useCanvasEffect, type Frame } from "./canvas";

/**
 * Black Friday: etiquetas de precio con su cordel que caen dando vueltas (giro en 3D)
 * y confeti de serpentina con los colores de la marca. Sin cifras inventadas: las
 * etiquetas llevan «%» o «Black Friday»; el descuento real se ve en la barra de oferta.
 */

type Tag = { x: number; y: number; size: number; speed: number; phase: number; flip: number; rotation: number; spin: number; color: string; text: string; depth: number };
type Ribbon = { x: number; y: number; speed: number; phase: number; flip: number; rotation: number; color: string; length: number };

const COLORS = ["#ff6b4a", "#6366f1", "#2dd4bf", "#1c1c26", "#f0532f"];
const TEXTS = ["%", "%", "BLACK", "FRIDAY", "%"];

function tag(ctx: CanvasRenderingContext2D, s: number, color: string, text: string, back: boolean) {
  const w = s * 2.2;
  const h = s * 1.15;
  ctx.fillStyle = back ? "#f5f3ef" : color;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + h * 0.4, -h / 2);
  ctx.lineTo(w / 2, -h / 2);
  ctx.lineTo(w / 2, h / 2);
  ctx.lineTo(-w / 2 + h * 0.4, h / 2);
  ctx.lineTo(-w / 2, 0);
  ctx.closePath();
  ctx.fill();
  // Agujero y cordel.
  ctx.fillStyle = back ? "#d6d3ce" : "rgba(255,255,255,0.9)";
  ctx.beginPath();
  ctx.arc(-w / 2 + h * 0.32, 0, h * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#c8a46a";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + h * 0.32, 0);
  ctx.quadraticCurveTo(-w / 2 - s * 0.4, -s * 0.5, -w / 2 - s * 0.2, -s * 1.1);
  ctx.stroke();
  if (!back) {
    ctx.fillStyle = color === "#1c1c26" ? "#ff6b4a" : "#ffffff";
    ctx.font = `700 ${text.length > 1 ? s * 0.42 : s * 0.8}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, h * 0.18, s * 0.03);
  }
}

export function Sale() {
  const ref = useCanvasEffect(() => {
    const tags: Tag[] = [];
    const ribbons: Ribbon[] = [];
    const makeTag = (width: number, height: number, anywhere: boolean): Tag => {
      const depth = Math.random() ** 1.2;
      return {
        x: random(0, width),
        y: anywhere ? random(-30, height) : random(-90, -30),
        size: 14 + depth * 11,
        speed: 0.6 + depth * 0.9,
        phase: random(0, Math.PI * 2),
        flip: random(0, Math.PI * 2),
        rotation: random(-0.5, 0.5),
        spin: random(-0.012, 0.012),
        color: pick(COLORS),
        text: pick(TEXTS),
        depth,
      };
    };
    const makeRibbon = (width: number, height: number, anywhere: boolean): Ribbon => ({
      x: random(0, width),
      y: anywhere ? random(-20, height) : random(-60, -10),
      speed: random(1, 2.2),
      phase: random(0, Math.PI * 2),
      flip: random(0, Math.PI * 2),
      rotation: random(0, Math.PI * 2),
      color: pick(COLORS),
      length: random(8, 16),
    });

    return ({ ctx, width, height, dt, time }: Frame) => {
      const tagCount = width < 640 ? 9 : 16;
      const ribbonCount = width < 640 ? 26 : 50;
      while (tags.length < tagCount) tags.push(makeTag(width, height, time < 100));
      while (ribbons.length < ribbonCount) ribbons.push(makeRibbon(width, height, time < 100));
      const darkUntil = darkHeroBottom();

      for (const r of ribbons) {
        r.phase += 0.05 * dt;
        r.flip += 0.12 * dt;
        r.rotation += 0.03 * dt;
        r.y += r.speed * dt;
        r.x += Math.sin(r.phase) * 0.8 * dt;
        if (r.y > height + 20) Object.assign(r, makeRibbon(width, height, false));
        ctx.save();
        ctx.translate(r.x, r.y);
        ctx.rotate(r.rotation);
        ctx.scale(1, Math.max(Math.abs(Math.cos(r.flip)), 0.15));
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = r.color === "#1c1c26" && r.y < darkUntil ? "#ffffff" : r.color;
        ctx.fillRect(-r.length / 2, -2, r.length, 4);
        ctx.restore();
      }

      for (const t of tags) {
        t.phase += 0.014 * dt;
        t.flip += 0.03 * dt;
        t.rotation += t.spin * dt;
        t.y += t.speed * dt;
        t.x += Math.sin(t.phase) * 0.7 * dt;
        if (t.y > height + 40) Object.assign(t, makeTag(width, height, false));
        const face = Math.cos(t.flip);
        ctx.save();
        ctx.translate(t.x, t.y);
        ctx.rotate(t.rotation + Math.sin(t.phase) * 0.3);
        ctx.scale(Math.max(Math.abs(face), 0.08), 1);
        ctx.globalAlpha = 0.6 + t.depth * 0.4;
        ctx.shadowColor = t.y < darkUntil ? "rgba(255,255,255,0.25)" : "rgba(28,28,38,0.18)";
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 2;
        tag(ctx, t.size, t.color, t.text, face < 0);
        ctx.restore();
      }
    };
  });

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}
