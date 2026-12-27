"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/**
 * Demo del hero: un cliente escribe fuera de horario y el asistente con IA le
 * contesta en segundos. Se reproduce sola la primera vez que se ve y luego el
 * visitante puede pulsar otras preguntas para probarlo él mismo.
 */

type Message = { id: number; from: "client" | "bot"; text: string };

const SCENARIOS = [
  {
    chip: "¿Tenéis hueco mañana?",
    question: "Hola, ¿tenéis hueco mañana por la tarde?",
    answer: "¡Hola! Sí: mañana hay libre a las 17:00 y a las 18:30. ¿Te reservo una de las dos?",
  },
  {
    chip: "¿Cuánto cuesta?",
    question: "¿Cuánto cuesta más o menos?",
    answer: "Depende de lo que necesites. Te paso ahora la lista de precios y, si quieres, mañana a primera hora te llama el equipo.",
  },
  {
    chip: "Quiero un presupuesto",
    question: "Necesito presupuesto para 200 unidades",
    answer: "¡Perfecto! Ya lo he pasado a ventas con prioridad alta. Te llega el presupuesto mañana antes de las 10:00.",
  },
];

const CLIENT_DELAY = 150;
const TYPING_MS = 1100;

export function HeroChatDemo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const nextId = useRef(0);
  const started = useRef(false);
  const inView = useInView(rootRef, { once: true, amount: 0.4 });
  const reduceMotion = useReducedMotion();
  const [messages, setMessages] = useState<Message[]>([]);
  const [typing, setTyping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [answered, setAnswered] = useState<number[]>([]);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, reduceMotion ? 0 : ms));
  };

  const run = (index: number) => {
    const scenario = SCENARIOS[index];
    setBusy(true);
    later(() => {
      setMessages((prev) => [...prev, { id: nextId.current++, from: "client" as const, text: scenario.question }].slice(-3));
      setTyping(true);
    }, CLIENT_DELAY);
    later(() => {
      setTyping(false);
      setMessages((prev) => [...prev, { id: nextId.current++, from: "bot" as const, text: scenario.answer }].slice(-3));
      setAnswered((prev) => (prev.includes(index) ? prev : [...prev, index]));
      setBusy(false);
    }, CLIENT_DELAY + TYPING_MS);
  };

  // Primera conversación automática al aparecer en pantalla.
  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    const kickoff = window.setTimeout(() => run(0), 0);
    return () => window.clearTimeout(kickoff);
    // `run` solo usa refs y setters estables: basta con reaccionar a `inView`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  return (
    <div ref={rootRef} className="mx-auto w-full max-w-md">
      <div className="overflow-hidden rounded-3xl border border-black/10 bg-brand-surface shadow-2xl shadow-brand-indigo/10">
        <div className="flex items-center gap-3 border-b border-black/10 bg-brand-ink px-5 py-4 text-brand-paper">
          <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-brand-accent font-heading text-sm font-semibold text-brand-ink">
            IA
          </span>
          <div className="min-w-0 flex-1 text-left">
            <p className="text-sm font-semibold">Asistente de tu negocio</p>
            <p className="flex items-center gap-1.5 text-xs text-brand-paper/60">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-teal" aria-hidden="true" />
              En línea · son las 23:47
            </p>
          </div>
        </div>

        {/* Altura fija: los mensajes antiguos se recortan por arriba, con un degradado. */}
        <div className="relative flex h-72 flex-col justify-end gap-2.5 overflow-hidden bg-brand-paper px-4 py-4 text-left" aria-live="polite">
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-10 bg-gradient-to-b from-brand-paper to-transparent" aria-hidden="true" />
          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                layout={!reduceMotion}
                initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className={`flex flex-col ${message.from === "client" ? "items-end" : "items-start"}`}
              >
                <p
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-snug ${
                    message.from === "client"
                      ? "rounded-br-md bg-brand-indigo text-white"
                      : "rounded-bl-md border border-black/10 bg-brand-surface text-brand-ink"
                  }`}
                >
                  {message.text}
                </p>
                {message.from === "bot" && (
                  <span className="mt-1 flex items-center gap-1 text-[11px] font-medium text-brand-teal-deep">
                    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M3 8.5 L6.5 12 L13 4.5" />
                    </svg>
                    Respondido al momento
                  </span>
                )}
              </motion.div>
            ))}
            {typing && (
              <motion.div
                key="typing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex w-fit items-center gap-1 rounded-2xl rounded-bl-md border border-black/10 bg-brand-surface px-4 py-3"
                aria-label="Escribiendo"
              >
                {[0, 1, 2].map((dot) => (
                  <motion.span
                    key={dot}
                    className="h-1.5 w-1.5 rounded-full bg-brand-muted"
                    animate={reduceMotion ? undefined : { opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: dot * 0.18 }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="border-t border-black/10 bg-brand-surface px-4 py-4 text-left">
          <p className="text-xs font-medium text-brand-muted">Pruébalo tú, pulsa una pregunta:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {SCENARIOS.map((scenario, index) => (
              <button
                key={scenario.chip}
                type="button"
                disabled={busy}
                onClick={() => run(index)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-wait disabled:opacity-50 ${
                  answered.includes(index)
                    ? "border-black/10 text-brand-muted"
                    : "border-brand-indigo/40 bg-brand-mist text-brand-indigo-deep hover:border-brand-indigo"
                }`}
              >
                {scenario.chip}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
