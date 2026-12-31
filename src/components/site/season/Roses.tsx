"use client";

import { darkHeroBottom, pick, random, useCanvasEffect, type Frame } from "./canvas";

/**
 * Sant Jordi: pétalos de rosa y hojas que caen dando vueltas en el aire (giran en
 * tres dimensiones) y algunos libros que bajan planeando mientras pasan sus páginas.
 */

type Piece = {
  kind: "petal" | "leaf" | "book";
  x: number;
  y: number;
  size: number;
  speed: number;
  phase: number;
  flip: number;
  flipSpeed: number;
  rotation: number;
  spin: number;
  color: [string, string];
  depth: number;
};

const PETALS: [string, string][] = [
  ["#ff5a6e", "#b3122e"],
  ["#ff7b8a", "#d11f3f"],
  ["#ff9aa8", "#e0324f"],
];
const BOOKS: [string, string][] = [
  ["#6366f1", "#3730a3"],
  ["#2dd4bf", "#0f766e"],
  ["#ff6b4a", "#c2410c"],
];

function petal(ctx: CanvasRenderingContext2D, s: number, colors: [string, string]) {
  const g = ctx.createLinearGradient(0, -s, 0, s);
  g.addColorStop(0, colors[0]);
  g.addColorStop(1, colors[1]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, s);
  ctx.bezierCurveTo(-s * 0.9, s * 0.2, -s * 0.8, -s * 0.9, 0, -s * 0.75);
  ctx.bezierCurveTo(s * 0.8, -s * 0.9, s * 0.9, s * 0.2, 0, s);
  ctx.fill();
  // Nervio central.
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.8);
  ctx.quadraticCurveTo(s * 0.1, 0, 0, -s * 0.55);
  ctx.stroke();
}

function leaf(ctx: CanvasRenderingContext2D, s: number) {
  ctx.fillStyle = "#3f9d5a";
  ctx.beginPath();
  ctx.moveTo(0, s);
  ctx.quadraticCurveTo(-s * 0.75, 0, 0, -s);
  ctx.quadraticCurveTo(s * 0.75, 0, 0, s);
  ctx.fill();
  ctx.strokeStyle = "#2a6e3e";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(0, s);
  ctx.lineTo(0, -s);
  ctx.stroke();
}

function book(ctx: CanvasRenderingContext2D, s: number, colors: [string, string], open: number) {
  // Tapas.
  ctx.fillStyle = colors[1];
  ctx.beginPath();
  ctx.moveTo(0, s * 0.1);
  ctx.lineTo(-s * 1.25, -s * 0.05 - open * s * 0.25);
  ctx.lineTo(-s * 1.25, -s * 0.95 - open * s * 0.25);
  ctx.lineTo(0, -s * 0.8);
  ctx.lineTo(s * 1.25, -s * 0.95 - open * s * 0.25);
  ctx.lineTo(s * 1.25, -s * 0.05 - open * s * 0.25);
  ctx.closePath();
  ctx.fill();
  // Páginas.
  ctx.fillStyle = "#fffaf0";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(side * s * 0.6, -s * 0.2 - open * s * 0.35, side * s * 1.15, -s * 0.1 - open * s * 0.25);
    ctx.lineTo(side * s * 1.15, -s * 0.88 - open * s * 0.25);
    ctx.quadraticCurveTo(side * s * 0.6, -s * 0.95 - open * s * 0.35, 0, -s * 0.75);
    ctx.closePath();
    ctx.fill();
  }
  // Líneas de texto.
  ctx.strokeStyle = "rgba(60,60,80,0.25)";
  ctx.lineWidth = 0.7;
  for (const side of [-1, 1]) {
    for (let l = 0; l < 3; l++) {
      ctx.beginPath();
      ctx.moveTo(side * s * 0.25, -s * (0.3 + l * 0.17) - open * s * 0.12);
      ctx.lineTo(side * s * 0.95, -s * (0.32 + l * 0.17) - open * s * 0.2);
      ctx.stroke();
    }
  }
  // Marcapáginas.
  ctx.strokeStyle = colors[0];
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(s * 0.15, -s * 0.2);
  ctx.lineTo(s * 0.2, s * 0.45);
  ctx.stroke();
}

export function Roses() {
  const ref = useCanvasEffect(() => {
    const pieces: Piece[] = [];
    const make = (width: number, height: number, anywhere: boolean, kind: Piece["kind"]): Piece => {
      const depth = Math.random() ** 1.2;
      return {
        kind,
        x: random(0, width),
        y: anywhere ? random(-20, height) : random(-80, -20),
        size: kind === "book" ? 13 + depth * 7 : kind === "leaf" ? 7 + depth * 7 : 8 + depth * 10,
        speed: kind === "book" ? 0.55 + depth * 0.4 : 0.6 + depth * 0.9,
        phase: random(0, Math.PI * 2),
        flip: random(0, Math.PI * 2),
        flipSpeed: kind === "book" ? 0.05 : random(0.02, 0.05),
        rotation: random(0, Math.PI * 2),
        spin: kind === "book" ? 0 : random(-0.02, 0.02),
        color: pick(kind === "book" ? BOOKS : PETALS),
        depth,
      };
    };

    return ({ ctx, width, height, dt, time }: Frame) => {
      const petals = width < 640 ? 18 : 32;
      const books = width < 640 ? 2 : 4;
      const count = (kind: Piece["kind"]) => pieces.filter((p) => p.kind === kind).length;
      while (count("petal") < petals) pieces.push(make(width, height, time < 100, "petal"));
      while (count("leaf") < Math.round(petals / 4)) pieces.push(make(width, height, time < 100, "leaf"));
      while (count("book") < books) pieces.push(make(width, height, time < 100, "book"));
      const darkUntil = darkHeroBottom();

      for (const p of pieces) {
        p.phase += 0.015 * dt;
        p.flip += p.flipSpeed * dt;
        p.rotation += p.spin * dt;
        p.y += p.speed * dt;
        p.x += Math.sin(p.phase) * (p.kind === "book" ? 0.9 : 0.6) * dt;
        if (p.y > height + 40) Object.assign(p, make(width, height, false, p.kind));

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.globalAlpha = 0.55 + p.depth * 0.45;
        if (p.y < darkUntil) {
          ctx.shadowColor = p.kind === "book" ? "rgba(255,255,255,0.25)" : "rgba(255,90,110,0.45)";
          ctx.shadowBlur = 10;
        }
        if (p.kind === "book") {
          ctx.rotate(Math.sin(p.phase) * 0.25);
          book(ctx, p.size, p.color, (Math.sin(p.flip) + 1) / 2);
        } else {
          ctx.rotate(p.rotation);
          // Giro en 3D: el pétalo se estrecha y se ensancha al dar la vuelta.
          ctx.scale(Math.max(Math.abs(Math.cos(p.flip)), 0.12), 1);
          if (p.kind === "petal") petal(ctx, p.size, p.color);
          else leaf(ctx, p.size);
        }
        ctx.restore();
      }
    };
  });

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}
