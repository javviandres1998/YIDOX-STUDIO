import Link from "next/link";
import { leadStatus, quoteStatus } from "@/data/crm";

export function PageHeader({
  title,
  description,
  actions,
  back,
  eyebrow,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  back?: { href: string; label: string };
  eyebrow?: React.ReactNode;
}) {
  return (
    <header className="mb-8">
      {back && (
        <Link href={back.href} className="mb-4 inline-flex items-center gap-1.5 text-sm text-crm-muted transition-colors hover:text-crm-text">
          <span aria-hidden="true">←</span> {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && <div className="crm-eyebrow mb-2">{eyebrow}</div>}
          <h1 className="font-heading text-[1.75rem] font-medium leading-tight tracking-tight text-crm-text sm:text-3xl">{title}</h1>
          {description && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-crm-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}

export function LeadStatusPill({ status }: { status: string }) {
  const item = leadStatus(status);
  return (
    <span className={`crm-pill ring-1 ring-inset ${item.className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} aria-hidden="true" />
      {item.label}
    </span>
  );
}

export function QuoteStatusPill({ status }: { status: string }) {
  const item = quoteStatus(status);
  return <span className={`crm-pill ring-1 ring-inset ${item.className}`}>{item.label}</span>;
}

/** Tarjeta de cifra: etiqueta, número grande y una nota opcional. */
export function StatCard({
  label,
  value,
  note,
  href,
  tone = "text-crm-text",
}: {
  label: string;
  value: React.ReactNode;
  note?: React.ReactNode;
  href?: string;
  tone?: string;
}) {
  const body = (
    <>
      <p className="text-sm text-crm-muted">{label}</p>
      <p className={`mt-2 font-heading text-3xl font-medium tabular-nums tracking-tight ${tone}`}>{value}</p>
      {note && <p className="mt-1 text-xs text-crm-muted">{note}</p>}
    </>
  );
  return href ? (
    <Link href={href} className="crm-card block transition-colors hover:border-crm-link/40">
      {body}
    </Link>
  ) : (
    <div className="crm-card">{body}</div>
  );
}

/** Tarjeta con título y, opcionalmente, una acción a la derecha. */
export function Panel({
  title,
  action,
  children,
  className = "",
  flush = false,
}: {
  title?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  flush?: boolean;
}) {
  return (
    <section className={`crm-card ${flush ? "!p-0" : ""} ${className}`}>
      {(title || action) && (
        <div className={`flex items-center justify-between gap-4 ${flush ? "border-b border-crm-line px-6 py-4" : "mb-4"}`}>
          {title && <h2 className="font-heading text-lg font-medium text-crm-text">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const MADRID = "Europe/Madrid";
const toDate = (value: string) => new Date(value.includes("T") || value.length === 10 ? value : `${value.replace(" ", "T")}Z`);

/** "2026-12-27 10:30:00" (UTC de SQLite) → "27 dic, 11:30" en hora de España. */
export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: MADRID }).format(
    toDate(value)
  );
}

/** Solo la fecha: "27 dic 2026". */
export function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric", timeZone: MADRID }).format(toDate(value));
}

/** "hoy", "ayer", "hace 5 días", "hace 3 meses". */
export function timeAgo(value: string) {
  const days = Math.floor((Date.now() - toDate(value).getTime()) / 86_400_000);
  if (days <= 0) return "hoy";
  if (days === 1) return "ayer";
  if (days < 30) return `hace ${days} días`;
  const months = Math.floor(days / 30);
  return months === 1 ? "hace 1 mes" : months < 12 ? `hace ${months} meses` : `hace ${Math.floor(months / 12)} año(s)`;
}

/** Iniciales para el avatar del cliente. */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("");
}

const AVATAR_TONES = ["bg-brand-accent/15 text-crm-hot", "bg-brand-indigo/15 text-crm-link", "bg-brand-teal/15 text-crm-positive", "bg-amber-400/20 text-crm-warn"];

export function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const tone = AVATAR_TONES[[...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % AVATAR_TONES.length];
  const sizes = { sm: "h-8 w-8 text-xs", md: "h-10 w-10 text-sm", lg: "h-14 w-14 text-lg" };
  return (
    <span className={`inline-flex flex-none items-center justify-center rounded-full font-semibold ${sizes[size]} ${tone}`} aria-hidden="true">
      {initials(name) || "?"}
    </span>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-crm-line px-6 py-12 text-center text-sm text-crm-muted">{children}</div>;
}

/** Etiqueta de estado genérica (fases de proyecto, cuotas, cobros). */
export function Pill({ label, className, dot }: { label: string; className: string; dot?: string }) {
  return (
    <span className={`crm-pill ring-1 ring-inset ${className}`}>
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />}
      {label}
    </span>
  );
}

/** Barra de progreso fina (tareas hechas de un proyecto). */
export function Progress({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2">
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-crm-text/[0.07]">
        <span className="block h-full rounded-full bg-brand-teal" style={{ width: `${pct}%` }} />
      </span>
      <span className="text-[11px] tabular-nums text-crm-muted">
        {done}/{total}
      </span>
    </div>
  );
}

/** "2026-12-29" → "29 dic". */
export function shortDate(value: string) {
  return new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${value.slice(0, 10)}T12:00:00Z`));
}
