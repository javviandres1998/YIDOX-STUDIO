"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Eyebrow } from "@/components/Eyebrow";
import { RevealOnScroll } from "@/components/RevealOnScroll";

/**
 * "Cómo funciona": un flujo real de n8n (lead de la web → CRM) que se va
 * ejecutando nodo a nodo mientras el visitante hace scroll. La sección es alta
 * y el lienzo queda fijo (sticky); el progreso del scroll decide qué nodo se
 * enciende y qué conexión se dibuja. Con prefers-reduced-motion se ve completo.
 */

type Step = {
  id: string;
  label: string;
  node: string;
  title: string;
  description: string;
  payload: string[];
  color: string;
  /** Centro del nodo en el lienzo horizontal (720 × 420). */
  x: number;
  y: number;
  /** Centro del nodo en el lienzo vertical para móvil (360 × 525). */
  mx: number;
  my: number;
};

const STEPS: Step[] = [
  {
    id: "form",
    label: "Disparador",
    node: "Formulario web",
    title: "Un cliente rellena el formulario de tu web",
    description:
      "Es el disparador: en cuanto alguien pulsa «Enviar», n8n se pone en marcha. No hace falta que nadie esté mirando el correo.",
    payload: ["nombre: Laura Pérez", "empresa: Distribuciones Garraf", "mensaje: «Necesito presupuesto para 200 unidades…»"],
    color: "#ff6b4a",
    x: 80,
    y: 210,
    mx: 180,
    my: 46,
  },
  {
    id: "ai",
    label: "Inteligencia artificial",
    node: "IA clasifica",
    title: "La IA lee el mensaje y lo entiende",
    description:
      "Detecta qué pide el cliente, lo urgente que es y a qué comercial le toca. Lo que antes era leer y decidir, ahora tarda un instante.",
    payload: ["tipo: presupuesto", "prioridad: alta", "asignado a: Marc (ventas)"],
    color: "#6366f1",
    x: 250,
    y: 210,
    mx: 180,
    my: 176,
  },
  {
    id: "crm",
    label: "Base de datos",
    node: "CRM",
    title: "Se guarda en tu CRM, completo y ordenado",
    description:
      "Ficha nueva con todos los datos y la clasificación de la IA. Nadie copia nada a mano y ningún lead se queda en el olvido.",
    payload: ["lead #1284 creado", "estado: nuevo", "origen: web"],
    color: "#2dd4bf",
    x: 420,
    y: 210,
    mx: 180,
    my: 306,
  },
  {
    id: "reply",
    label: "Respuesta",
    node: "Email al cliente",
    title: "El cliente recibe respuesta al momento",
    description:
      "Un email personalizado le confirma que lo has recibido y cuándo le contactaréis. Sigue contigo en vez de pedir presupuesto a otro.",
    payload: ["para: laura@garraf.es", "asunto: «Hemos recibido tu solicitud»", "enviado ✓"],
    color: "#ff6b4a",
    x: 630,
    y: 100,
    mx: 90,
    my: 456,
  },
  {
    id: "notify",
    label: "Aviso al equipo",
    node: "Aviso al comercial",
    title: "Tu comercial recibe el aviso con el resumen",
    description:
      "Por WhatsApp o por email, con lo que pide el cliente y su prioridad. Solo tiene que llamar: el trabajo administrativo ya está hecho.",
    payload: ["para: Marc", "«Lead prioritario: Distribuciones Garraf»", "entregado ✓"],
    color: "#6366f1",
    x: 630,
    y: 320,
    mx: 270,
    my: 456,
  },
];

/** Conexiones entre nodos: índice del nodo de destino y su path SVG. */
const EDGES: { to: number; d: string; dm: string }[] = [
  { to: 1, d: "M122 210 H208", dm: "M180 110 V140" },
  { to: 2, d: "M292 210 H378", dm: "M180 240 V270" },
  { to: 3, d: "M462 210 C530 210 530 100 588 100", dm: "M180 370 C180 400 90 390 90 420" },
  { to: 4, d: "M462 210 C530 210 530 320 588 320", dm: "M180 370 C180 400 270 390 270 420" },
];

const LAYOUTS = {
  wide: { width: 720, height: 420, node: 84 },
  tall: { width: 360, height: 525, node: 72 },
} as const;

function NodeIcon({ id }: { id: string }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (id) {
    case "form":
      return (
        <g {...common}>
          <rect x="-13" y="-15" width="26" height="30" rx="3" />
          <path d="M-7 -6 H7 M-7 1 H7 M-7 8 H2" />
        </g>
      );
    case "ai":
      return (
        <g {...common}>
          <path d="M0 -15 L4 -4 L15 0 L4 4 L0 15 L-4 4 L-15 0 L-4 -4 Z" />
        </g>
      );
    case "crm":
      return (
        <g {...common}>
          <ellipse cx="0" cy="-10" rx="13" ry="5" />
          <path d="M-13 -10 V10 C-13 13 -7 15 0 15 C7 15 13 13 13 10 V-10" />
          <path d="M-13 0 C-13 3 -7 5 0 5 C7 5 13 3 13 0" />
        </g>
      );
    case "reply":
      return (
        <g {...common}>
          <rect x="-15" y="-11" width="30" height="22" rx="3" />
          <path d="M-15 -9 L0 3 L15 -9" />
        </g>
      );
    default:
      return (
        <g {...common}>
          <path d="M-10 6 V-2 C-10 -8 -6 -12 0 -12 C6 -12 10 -8 10 -2 V6 L13 10 H-13 Z" />
          <path d="M-4 13 C-3 16 3 16 4 13" />
        </g>
      );
  }
}

function Edge({ d, progress, index }: { d: string; progress: MotionValue<number>; index: number }) {
  // Cada conexión se dibuja justo antes de que se encienda su nodo de destino.
  const total = STEPS.length;
  const start = (index - 0.75) / total;
  const end = index / total;
  const pathLength = useTransform(progress, [start, end], [0, 1], { clamp: true });

  return (
    <>
      <path d={d} fill="none" stroke="rgba(28,28,38,0.14)" strokeWidth="2" strokeDasharray="4 6" />
      <motion.path d={d} fill="none" stroke="#1c1c26" strokeWidth="2.5" style={{ pathLength }} />
    </>
  );
}

function FlowCanvas({
  active,
  progress,
  layout,
  className,
}: {
  active: number;
  progress: MotionValue<number>;
  layout: keyof typeof LAYOUTS;
  className?: string;
}) {
  const { width, height, node: NODE } = LAYOUTS[layout];
  const tall = layout === "tall";
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={`h-auto w-full ${className ?? ""}`} role="img" aria-label="Flujo de n8n: formulario web, IA, CRM, email al cliente y aviso al comercial">
      <defs>
        <pattern id={`flow-grid-${layout}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1.2" fill="rgba(28,28,38,0.12)" />
        </pattern>
      </defs>
      <rect width={width} height={height} fill={`url(#flow-grid-${layout})`} />

      {EDGES.map((edge) => (
        <Edge key={edge.to} d={tall ? edge.dm : edge.d} progress={progress} index={edge.to} />
      ))}

      {STEPS.map((step, index) => {
        const on = index <= active;
        const current = index === active;
        return (
          <g key={step.id} transform={`translate(${tall ? step.mx : step.x} ${tall ? step.my : step.y})`}>
            {current && (
              <motion.rect
                x={-NODE / 2 - 8}
                y={-NODE / 2 - 8}
                width={NODE + 16}
                height={NODE + 16}
                rx="22"
                fill={step.color}
                initial={{ opacity: 0.35 }}
                animate={{ opacity: [0.35, 0.1, 0.35] }}
                transition={{ duration: 1.8, repeat: Infinity }}
              />
            )}
            <rect
              x={-NODE / 2}
              y={-NODE / 2}
              width={NODE}
              height={NODE}
              rx="16"
              fill="#ffffff"
              stroke={on ? step.color : "rgba(28,28,38,0.15)"}
              strokeWidth={on ? 2.5 : 1.5}
              style={{ transition: "stroke 300ms" }}
            />
            <g
              style={{ color: on ? step.color : "rgba(28,28,38,0.35)", transition: "color 300ms" }}
            >
              <NodeIcon id={step.id} />
            </g>
            {on && index < active && (
              <g transform={`translate(${NODE / 2 - 4} ${-NODE / 2 + 4})`}>
                <circle r="10" fill="#0f766e" />
                <path d="M-4 0 L-1 3 L4 -3" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
              </g>
            )}
            <text
              y={NODE / 2 + 20}
              textAnchor="middle"
              fontSize="14"
              fontWeight="600"
              fill={on ? "#1c1c26" : "rgba(28,28,38,0.45)"}
              style={{ transition: "fill 300ms" }}
            >
              {step.node}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Payload({ step }: { step: Step }) {
  return (
    <motion.div
      key={step.id}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-black/10 bg-brand-ink px-5 py-4 font-mono text-xs leading-relaxed text-brand-paper/90 sm:text-sm"
    >
      <p className="mb-1 text-[11px] uppercase tracking-[0.2em] text-brand-paper/50">Datos que viajan · {step.node}</p>
      {step.payload.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </motion.div>
  );
}

export function AutomationFlow() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  // Sin animaciones, el flujo se muestra completo (progreso fijo a 1).
  const fullProgress = useMotionValue(1);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.min(STEPS.length - 1, Math.floor(value * STEPS.length));
    setActive((current) => (current === next ? current : next));
  });

  const shownActive = reduceMotion ? STEPS.length - 1 : active;
  const step = STEPS[shownActive];

  return (
    <section id="como-funciona" className="bg-brand-paper">
      <div className="px-6 pt-24 sm:pt-32">
        <RevealOnScroll className="mx-auto max-w-6xl">
          <Eyebrow>Cómo funciona</Eyebrow>
          <h2 className="mt-4 max-w-3xl text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
            Detectamos el trabajo que se repite y lo convertimos en un proceso que funciona solo
          </h2>
          <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">
            Conectamos tus herramientas —web, CRM, correo, WhatsApp— con{" "}
            <strong className="font-semibold text-brand-ink">n8n</strong>, y añadimos inteligencia
            artificial donde hay que leer, entender o decidir. Así se ve una automatización real
            de principio a fin.
          </p>
        </RevealOnScroll>
      </div>

      {/* Zona alta con el lienzo fijo: el scroll hace avanzar el flujo. */}
      <div ref={sectionRef} className={reduceMotion ? "" : "relative h-[340vh]"}>
        <div className={reduceMotion ? "px-6 py-16" : "sticky top-0 flex min-h-screen items-center px-6 pb-8 pt-24"}>
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] lg:gap-14">
            <div className="order-2 lg:order-1">
              <ol className="flex flex-col gap-1">
                {STEPS.map((item, index) => {
                  const isCurrent = index === shownActive;
                  return (
                    <li
                      key={item.id}
                      className={`rounded-xl border-l-2 py-2 pl-4 transition-all duration-300 ${
                        isCurrent ? "border-brand-ink opacity-100" : "border-black/10 opacity-40"
                      } ${!isCurrent ? "hidden lg:block" : ""}`}
                    >
                      <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-brand-muted">
                        {String(index + 1).padStart(2, "0")} · {item.label}
                      </p>
                      <h3 className="mt-1 font-heading text-lg font-medium leading-snug">{item.title}</h3>
                      {isCurrent && (
                        <p className="mt-2 text-sm leading-relaxed text-brand-muted">{item.description}</p>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="order-1 flex flex-col gap-4 lg:order-2">
              <div className="overflow-hidden rounded-2xl border border-black/10 bg-brand-surface p-3 shadow-sm sm:p-5">
                <div className="mb-2 flex items-center justify-between px-1 text-xs text-brand-muted">
                  <span className="font-medium">Workflow · Lead de la web → CRM</span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-brand-teal-deep" aria-hidden="true" /> Activo
                  </span>
                </div>
                <FlowCanvas
                  layout="wide"
                  className="hidden sm:block"
                  active={shownActive}
                  progress={reduceMotion ? fullProgress : scrollYProgress}
                />
                <FlowCanvas
                  layout="tall"
                  className="sm:hidden"
                  active={shownActive}
                  progress={reduceMotion ? fullProgress : scrollYProgress}
                />
              </div>
              <div className="hidden sm:block">
                <Payload step={step} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 pb-24 sm:pb-32">
        <RevealOnScroll className="mx-auto flex max-w-6xl flex-col gap-6 rounded-2xl border border-black/10 bg-brand-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <p className="max-w-2xl text-pretty font-heading text-lg font-medium leading-snug sm:text-xl">
            Todo esto pasa en segundos, sin que nadie de tu equipo toque nada. Cada flujo se diseña a
            medida de cómo trabajas tú.
          </p>
          <Link
            href="/automatizaciones"
            className="inline-flex flex-none items-center justify-center rounded-full border border-black/20 px-6 py-3 text-sm font-semibold transition-colors hover:border-brand-indigo-deep hover:text-brand-indigo-deep"
          >
            Ver automatizaciones reales
          </Link>
        </RevealOnScroll>
      </div>
    </section>
  );
}

