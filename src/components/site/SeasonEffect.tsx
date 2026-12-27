"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { EffectId } from "@/lib/seasons";

/** Pseudoaleatorio determinista (igual en cada render): evita parpadeos y cumple la pureza de React. */
function rand(index: number, salt: number) {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

type ParticleOptions = {
  count: number;
  glyphs: { content: ReactNode; color?: string }[];
  size: [number, number];
  duration: [number, number];
  rise?: boolean;
  spin?: boolean;
  opacity?: number;
  className?: string;
};

function Particles({ count, glyphs, size, duration, rise, spin, opacity = 0.9, className }: ParticleOptions) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const glyph = glyphs[i % glyphs.length];
        const dur = duration[0] + rand(i, 2) * (duration[1] - duration[0]);
        const style = {
          "--x": `${rand(i, 1) * 100}%`,
          "--size": `${size[0] + rand(i, 3) * (size[1] - size[0])}px`,
          "--dur": `${dur}s`,
          "--delay": `${-rand(i, 4) * dur}s`,
          "--drift": `${(rand(i, 5) - 0.5) * 160}px`,
          "--spin": spin ? `${(rand(i, 6) - 0.5) * 720}deg` : "0deg",
          color: glyph.color,
          opacity,
        } as CSSProperties;
        return (
          <div key={i} className={`yx-particle ${rise ? "yx-particle--rise" : ""} ${className ?? ""}`} style={style}>
            <span>{glyph.content}</span>
          </div>
        );
      })}
    </>
  );
}

function Snow() {
  const dot = (color: string) => ({
    content: <i className="block h-[0.5em] w-[0.5em] rounded-full shadow-[0_0_6px_rgba(99,102,241,0.35)]" style={{ background: color }} />,
  });
  return (
    <Particles
      count={42}
      glyphs={[dot("#c7d2fe"), dot("#e0e7ff"), { content: "❄", color: "#a5b4fc" }, dot("#bfdbfe"), dot("#c7d2fe")]}
      size={[10, 22]}
      duration={[9, 18]}
      opacity={0.85}
    />
  );
}

function Percentages() {
  return (
    <Particles
      count={26}
      glyphs={[
        { content: "%", color: "#ff6b4a" },
        { content: "−20%", color: "#6366f1" },
        { content: "%", color: "#2dd4bf" },
        { content: "−15%", color: "#ff6b4a" },
        { content: "%", color: "#6366f1" },
        { content: "−10%", color: "#0f766e" },
      ]}
      size={[16, 34]}
      duration={[7, 13]}
      spin
      className="font-heading font-semibold"
      opacity={0.75}
    />
  );
}

function Hearts() {
  return (
    <Particles
      count={22}
      glyphs={[
        { content: "♥", color: "#ff6b4a" },
        { content: "♥", color: "#fb7185" },
        { content: "♥", color: "#f43f5e" },
      ]}
      size={[14, 32]}
      duration={[9, 16]}
      rise
      opacity={0.7}
    />
  );
}

function RosesAndBooks() {
  return (
    <Particles
      count={16}
      glyphs={[{ content: "🌹" }, { content: "📕" }, { content: "🌹" }, { content: "📘" }]}
      size={[18, 30]}
      duration={[11, 19]}
      spin
      opacity={0.85}
    />
  );
}

function Bats() {
  return (
    <>
      {Array.from({ length: 7 }, (_, i) => {
        const dur = 10 + rand(i, 7) * 8;
        const style = {
          "--y": `${6 + rand(i, 8) * 55}vh`,
          "--size": `${18 + rand(i, 9) * 18}px`,
          "--dur": `${dur}s`,
          "--delay": `${-rand(i, 10) * dur}s`,
        } as CSSProperties;
        return (
          <div key={i} className="yx-bat" style={style}>
            <span>🦇</span>
          </div>
        );
      })}
    </>
  );
}

function ThreeKings() {
  return (
    <div className="yx-caravan">
      <span className="yx-star mb-16 text-3xl">⭐</span>
      {[0, 1, 2].map((king) => (
        <span key={king} className="yx-bob flex flex-col items-center" style={{ animationDelay: `${king * 0.25}s` }}>
          <span className="-mb-1 text-lg">👑</span>
          <span className="text-5xl">🐫</span>
        </span>
      ))}
      <span className="yx-bob text-2xl" style={{ animationDelay: "0.6s" }}>
        🎁
      </span>
    </div>
  );
}

const FIREWORK_COLORS = ["#ff6b4a", "#2dd4bf", "#6366f1", "#fbbf24", "#f472b6"];

function Fireworks() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string };
    let sparks: Spark[] = [];
    let frame = 0;
    let nextBurst = 0;

    const resize = () => {
      canvas.width = window.innerWidth * devicePixelRatio;
      canvas.height = window.innerHeight * devicePixelRatio;
      context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const burst = () => {
      const x = window.innerWidth * (0.1 + Math.random() * 0.8);
      const y = window.innerHeight * (0.1 + Math.random() * 0.35);
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      for (let i = 0; i < 46; i++) {
        const angle = (Math.PI * 2 * i) / 46;
        const speed = 1.5 + Math.random() * 2.5;
        sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color });
      }
    };

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      if (document.hidden) return;
      if (time > nextBurst) {
        burst();
        nextBurst = time + 900 + Math.random() * 1300;
      }
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      sparks = sparks.filter((spark) => spark.life > 0);
      for (const spark of sparks) {
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.vy += 0.035;
        spark.vx *= 0.985;
        spark.life -= 0.012;
        context.globalAlpha = Math.max(spark.life, 0);
        context.fillStyle = spark.color;
        context.beginPath();
        context.arc(spark.x, spark.y, 2.2, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}

const RENDERERS: Record<EffectId, () => ReactNode> = {
  nieve: () => <Snow />,
  porcentajes: () => <Percentages />,
  corazones: () => <Hearts />,
  rosas: () => <RosesAndBooks />,
  murcielagos: () => <Bats />,
  fuegos: () => <Fireworks />,
  reyes: () => <ThreeKings />,
};

/** Capa decorativa a pantalla completa: no se puede pulsar ni tapa nada. */
export function SeasonEffect({ effect }: { effect: EffectId }) {
  const render = RENDERERS[effect];
  if (!render) return null;
  return (
    <div aria-hidden="true" className="yx-no-print pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {render()}
    </div>
  );
}
