"use client";

import { todayInSpain } from "@/lib/seasons";
import { darkHeroBottom, pick, random, useCanvasEffect, type Frame } from "./canvas";

/**
 * Fuegos artificiales realistas: cohetes que suben dejando estela, estallan en el
 * punto más alto y sus chispas caen con gravedad y rozamiento del aire. Varios tipos
 * (peonía, sauce dorado, anillo, palmera y crepitante). Sobre la portada oscura se
 * suman como luz; sobre fondo claro se pintan con colores más intensos.
 */

const GRAVITY = 0.045;

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  drag: number;
  color: string;
  size: number;
  trail: number[];
  trailLength: number;
  twinkle: boolean;
  crackle: boolean;
  light: boolean;
};

type Rocket = { x: number; y: number; vx: number; vy: number; color: string; light: boolean; text?: boolean; textSize?: number };

/**
 * Dónde se escribe el texto para no tapar el titular: en el ordenador, encima de la demo
 * del chat; en el móvil, en el hueco entre la línea de confianza y la demo; en el resto
 * de páginas, arriba y centrado.
 */
function textSpot(width: number, height: number) {
  const chat = document.querySelector<HTMLElement>("#inicio .max-w-md");
  const trust = document.querySelector<HTMLElement>("#inicio .yx-hero-rise > p:last-child");
  const chatBox = chat?.getBoundingClientRect();
  if (width >= 1024 && chatBox && chatBox.top > 110) {
    return { x: chatBox.left + chatBox.width / 2, y: Math.max(chatBox.top - 48, 96), size: Math.min(chatBox.width * 0.16, 72) };
  }
  const trustBox = trust?.getBoundingClientRect();
  if (trustBox && chatBox) {
    const gap = chatBox.top - trustBox.bottom;
    const y = (trustBox.bottom + chatBox.top) / 2;
    if (gap > 34 && y < height - 30 && y > 100) return { x: width / 2, y, size: Math.min(width * 0.11, gap * 0.78, 46) };
  }
  return { x: width / 2, y: Math.max(height * 0.2, 120), size: Math.min(width * 0.1, 84) };
}
/** Chispa del cohete que escribe el texto: vuela a su sitio, brilla y luego cae. */
type Letter = { sx: number; sy: number; tx: number; ty: number; x: number; y: number; vx: number; vy: number; t: number; hold: number; life: number; color: string; light: boolean };

/** Año que se celebra: el 31 de diciembre ya es el siguiente. */
function celebratedYear() {
  const [year, month] = todayInSpain().split("-").map(Number);
  return month === 12 ? year + 1 : year;
}

/** Puntos que forman el texto, tomados de dibujarlo en un lienzo aparte. */
function textPoints(text: string, size: number) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return { points: [] as [number, number][], width: 0, height: 0 };
  const family = getComputedStyle(document.body).getPropertyValue("--font-heading").trim() || "system-ui, sans-serif";
  const font = `600 ${size}px ${family}, system-ui, sans-serif`;
  ctx.font = font;
  const width = Math.ceil(ctx.measureText(text).width) + 8;
  const height = Math.ceil(size * 1.3);
  canvas.width = width;
  canvas.height = height;
  ctx.font = font;
  ctx.textBaseline = "middle";
  // Con trazo además del relleno: letras gruesas que se leen bien hechas de chispas.
  ctx.lineWidth = Math.max(1.5, size * 0.045);
  ctx.lineJoin = "round";
  ctx.strokeText(text, 4, height / 2);
  ctx.fillText(text, 4, height / 2);
  const data = ctx.getImageData(0, 0, width, height).data;
  const gap = Math.max(2, Math.round(size / 17));
  const points: [number, number][] = [];
  for (let y = 0; y < height; y += gap) {
    for (let x = 0; x < width; x += gap) {
      if (data[(y * width + x) * 4 + 3] > 140) points.push([x + random(-0.6, 0.6), y + random(-0.6, 0.6)]);
    }
  }
  return { points, width, height };
}

const TEXT_NIGHT = ["#ffd27a", "#ffb35c", "#ff6b4a", "#ff7ac6", "#a5a7ff"];
const TEXT_DAY = ["#e5a400", "#f0532f", "#e8338f", "#4f46e5"];
type Flash = { x: number; y: number; life: number; color: string; light: boolean };

// Colores de pirotecnia reales y los de la marca, en versión para noche y para día.
const NIGHT = ["#ffd27a", "#fff1d6", "#ff5a3c", "#ff6b4a", "#4dffa6", "#2dd4bf", "#6f9bff", "#8b8dff", "#d77bff", "#ff7ac6"];
const DAY = ["#e5a400", "#ff4a24", "#f0532f", "#0fb58f", "#0f9f8f", "#3b5bff", "#4f46e5", "#a83dff", "#e8338f"];
const GOLD_NIGHT = "#ffc961";
const GOLD_DAY = "#d99000";

type Kind = "peony" | "willow" | "ring" | "palm" | "crackle";
const KINDS: Kind[] = ["peony", "peony", "willow", "ring", "palm", "crackle", "peony"];

export function Fireworks({ newYear = "¡Feliz {year}!" }: { newYear?: string }) {
  const ref = useCanvasEffect(() => {
    const sparks: Spark[] = [];
    const rockets: Rocket[] = [];
    const flashes: Flash[] = [];
    let nextLaunch = 300;
    const letters: Letter[] = [];
    let nextText = 2600;
    const message = newYear.replace("{year}", String(celebratedYear()));

    // El cohete del texto estalla y sus chispas dibujan «¡Feliz 2027!» en el cielo.
    const writeText = (cx: number, cy: number, size: number, light: boolean) => {
      const { points, width: w, height: h } = textPoints(message, size);
      const palette = light ? TEXT_NIGHT : TEXT_DAY;
      const left = Math.max(cx - w / 2, 8);
      for (const [px, py] of points.slice(0, 2200)) {
        const band = Math.min(Math.floor((px / w) * palette.length), palette.length - 1);
        letters.push({
          sx: cx + random(-6, 6),
          sy: cy + random(-6, 6),
          tx: left + px,
          ty: cy - h / 2 + py,
          x: cx,
          y: cy,
          vx: 0,
          vy: 0,
          t: 0,
          hold: random(150, 190),
          life: 1,
          color: palette[band],
          light,
        });
      }
    };

    const spark = (x: number, y: number, vx: number, vy: number, color: string, light: boolean, extra: Partial<Spark> = {}): Spark => ({
      x,
      y,
      vx,
      vy,
      life: 1,
      decay: random(0.009, 0.014),
      drag: 0.975,
      color,
      size: random(1.4, 2.2),
      trail: [],
      trailLength: 5,
      twinkle: false,
      crackle: false,
      light,
      ...extra,
    });

    const explode = (rocket: Rocket, width: number) => {
      const { x, y, light } = rocket;
      if (rocket.text) {
        flashes.push({ x, y, life: 1, color: rocket.color, light });
        writeText(x, y, rocket.textSize ?? 60, light);
        return;
      }
      const palette = light ? NIGHT : DAY;
      const color = rocket.color;
      const second = Math.random() < 0.35 ? pick(palette) : color;
      const scale = Math.min(width / 900, 1) * 0.35 + 0.65;
      const kind = pick(KINDS);
      flashes.push({ x, y, life: 1, color, light });

      if (kind === "peony" || kind === "crackle") {
        const count = Math.round(random(90, 130) * scale);
        const power = random(4.3, 6) * scale;
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          // Velocidad casi igual para todas: da la forma de esfera de un castillo de verdad.
          const speed = power * (0.84 + Math.random() * 0.16);
          sparks.push(
            spark(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, i % 2 ? color : second, light, {
              crackle: kind === "crackle",
              twinkle: kind === "crackle" || Math.random() < 0.25,
            })
          );
        }
      } else if (kind === "willow") {
        const gold = light ? GOLD_NIGHT : GOLD_DAY;
        const count = Math.round(random(110, 150) * scale);
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = random(2.8, 4.3) * scale;
          sparks.push(
            spark(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, gold, light, {
              decay: random(0.0045, 0.007),
              drag: 0.955,
              size: random(1.1, 1.7),
              trailLength: 14,
              twinkle: true,
            })
          );
        }
      } else if (kind === "ring") {
        const count = Math.round(56 * scale);
        const tilt = random(0.35, 0.8);
        const rotation = random(0, Math.PI);
        const power = random(4, 5.2) * scale;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count;
          const rx = Math.cos(angle) * power;
          const ry = Math.sin(angle) * power * tilt;
          sparks.push(
            spark(
              x,
              y,
              rx * Math.cos(rotation) - ry * Math.sin(rotation),
              rx * Math.sin(rotation) + ry * Math.cos(rotation),
              color,
              light,
              { size: 2.2 }
            )
          );
        }
        // Núcleo pequeño de otro color.
        for (let i = 0; i < 24; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = random(0.6, 1.4) * scale;
          sparks.push(spark(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, second, light, { twinkle: true }));
        }
      } else {
        // Palmera: pocas ramas gruesas con mucha estela.
        const count = Math.round(random(9, 13));
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + random(-0.15, 0.15);
          const speed = random(4.2, 5.4) * scale;
          sparks.push(
            spark(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed - 0.6, light ? GOLD_NIGHT : GOLD_DAY, light, {
              decay: 0.008,
              drag: 0.968,
              size: 3,
              trailLength: 18,
            })
          );
        }
      }
    };

    const launch = (width: number, height: number) => {
      const heroBottom = darkHeroBottom();
      const onHero = heroBottom > height * 0.35;
      // En la portada, cielo amplio; fuera de ella, solo la franja de arriba para no tapar el texto.
      const apex = onHero ? random(height * 0.1, Math.min(heroBottom, height) * 0.48) : random(height * 0.06, height * 0.26);
      const startY = height + 10;
      const vy = -Math.sqrt(2 * GRAVITY * (startY - apex));
      const x = random(width * 0.12, width * 0.88);
      const light = apex < heroBottom;
      rockets.push({ x, y: startY, vx: random(-0.6, 0.6), vy, color: pick(light ? NIGHT : DAY), light });
    };

    return ({ ctx, width, height, dt, time }: Frame) => {
      const onHero = darkHeroBottom() > height * 0.35;
      if (time > nextText) {
        const heroBottom = darkHeroBottom();
        const spot = textSpot(width, height);
        const targetY = spot.y;
        const startY = height + 10;
        rockets.push({
          x: spot.x,
          textSize: spot.size,
          y: startY,
          vx: 0,
          vy: -Math.sqrt(2 * GRAVITY * (startY - targetY)),
          color: "#ffd27a",
          light: targetY < heroBottom,
          text: true,
        });
        nextText = time + 16000;
        nextLaunch = Math.max(nextLaunch, time + 2500);
      }
      if (time > nextLaunch) {
        launch(width, height);
        if (onHero && Math.random() < 0.3) launch(width, height);
        // Más espectáculo en la portada; más calma mientras se lee.
        nextLaunch = time + (onHero ? random(900, 1900) : random(2600, 4600));
      }

      // Cohetes subiendo con su estela de chispas.
      for (let i = rockets.length - 1; i >= 0; i--) {
        const rocket = rockets[i];
        rocket.x += rocket.vx * dt;
        rocket.y += rocket.vy * dt;
        rocket.vy += GRAVITY * dt;
        if (Math.random() < 0.9) {
          sparks.push(
            spark(rocket.x, rocket.y, random(-0.3, 0.3), random(0.4, 1.2), rocket.light ? "#ffcf8a" : "#f08a24", rocket.light, {
              decay: random(0.03, 0.05),
              size: random(0.8, 1.4),
              trailLength: 0,
            })
          );
        }
        if (rocket.vy >= -0.4) {
          explode(rocket, width);
          rockets.splice(i, 1);
        }
      }

      // Destello del estallido.
      for (let i = flashes.length - 1; i >= 0; i--) {
        const flash = flashes[i];
        flash.life -= 0.06 * dt;
        if (flash.life <= 0) {
          flashes.splice(i, 1);
          continue;
        }
        const radius = 70 * (1.2 - flash.life);
        const glow = ctx.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, radius);
        glow.addColorStop(0, flash.light ? "rgba(255,245,225,0.55)" : "rgba(255,200,120,0.28)");
        glow.addColorStop(1, "rgba(255,200,120,0)");
        ctx.globalCompositeOperation = flash.light ? "lighter" : "source-over";
        ctx.globalAlpha = flash.life;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(flash.x, flash.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Chispas: física, estela y parpadeo final.
      ctx.lineCap = "round";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        if (s.trailLength > 0) {
          s.trail.push(s.x, s.y);
          if (s.trail.length > s.trailLength * 2) s.trail.splice(0, 2);
        }
        const drag = Math.pow(s.drag, dt);
        s.vx *= drag;
        s.vy = s.vy * drag + GRAVITY * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= s.decay * dt;

        if (s.life <= 0 || s.y > height + 20) {
          // Crepitante: al apagarse suelta un chasquido blanco.
          if (s.crackle && s.life <= 0 && Math.random() < 0.5) {
            for (let k = 0; k < 3; k++) {
              sparks.push(
                spark(s.x, s.y, random(-1.2, 1.2), random(-1.2, 1.2), s.light ? "#fffbe8" : "#fbbf24", s.light, {
                  decay: random(0.06, 0.1),
                  size: 1.2,
                  trailLength: 0,
                })
              );
            }
          }
          sparks.splice(i, 1);
          continue;
        }

        let alpha = Math.min(s.life * 1.4, 1);
        if (s.twinkle && s.life < 0.45) alpha *= Math.random() < 0.5 ? 0.15 : 1;
        ctx.globalCompositeOperation = s.light ? "lighter" : "source-over";
        ctx.strokeStyle = s.color;
        ctx.fillStyle = s.color;

        if (s.trail.length >= 4) {
          ctx.lineWidth = s.size;
          for (let t = 2; t < s.trail.length; t += 2) {
            ctx.globalAlpha = alpha * (t / s.trail.length) * 0.55;
            ctx.beginPath();
            ctx.moveTo(s.trail[t - 2], s.trail[t - 1]);
            ctx.lineTo(s.trail[t], s.trail[t + 1]);
            ctx.stroke();
          }
        }
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.6 + s.life * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }

      // Chispas del texto: vuelan a su sitio, brillan, y al final caen y se apagan.
      for (let i = letters.length - 1; i >= 0; i--) {
        const l = letters[i];
        l.t += dt;
        if (l.t < 42) {
          const k = 1 - Math.pow(1 - l.t / 42, 3);
          l.x = l.sx + (l.tx - l.sx) * k;
          l.y = l.sy + (l.ty - l.sy) * k;
        } else if (l.t < 42 + l.hold) {
          l.x = l.tx + Math.sin((l.t + l.ty) / 9) * 0.35;
          l.y = l.ty;
        } else {
          if (l.vx === 0) l.vx = random(-0.35, 0.35);
          l.vy += GRAVITY * 0.55 * dt;
          l.x += l.vx * dt;
          l.y += l.vy * dt;
          l.life -= 0.014 * dt;
          if (l.life <= 0) {
            letters.splice(i, 1);
            continue;
          }
        }
        ctx.globalCompositeOperation = l.light ? "lighter" : "source-over";
        ctx.globalAlpha = l.life * (l.t > 42 && Math.random() < 0.08 ? 0.35 : 1);
        ctx.fillStyle = l.color;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.light ? 1.5 : 1.35, 0, Math.PI * 2);
        ctx.fill();
      }

      // Tope de chispas para no ahogar los móviles.
      if (sparks.length > 2200) sparks.splice(0, sparks.length - 2200);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };
  });

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}
