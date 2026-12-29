/** Puntuación 0-100 de una empresa en prospección (verde ≥ 60, ámbar ≥ 35). */
export function ScoreBadge({ score, manual = false, size = "md" }: { score: number; manual?: boolean; size?: "md" | "lg" }) {
  const tone = score >= 60 ? "text-crm-positive ring-emerald-500/30 bg-emerald-500/10" : score >= 35 ? "text-crm-warn ring-amber-500/30 bg-amber-500/10" : "text-crm-muted ring-crm-line bg-crm-sunken";
  return (
    <span
      title={manual ? "Puntuación corregida a mano" : "Puntuación automática"}
      className={`inline-flex flex-none items-center justify-center rounded-full font-heading font-semibold tabular-nums ring-1 ring-inset ${tone} ${
        size === "lg" ? "h-14 w-14 text-xl" : "h-10 w-10 text-sm"
      }`}
    >
      {score}
      {manual && <span className="sr-only"> (a mano)</span>}
    </span>
  );
}
