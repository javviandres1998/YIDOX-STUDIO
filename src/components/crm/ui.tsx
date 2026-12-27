import { leadStatus, quoteStatus } from "@/data/crm";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function LeadStatusPill({ status }: { status: string }) {
  const item = leadStatus(status);
  return <span className={`crm-pill ring-1 ring-inset ${item.className}`}>{item.label}</span>;
}

export function QuoteStatusPill({ status }: { status: string }) {
  const item = quoteStatus(status);
  return <span className={`crm-pill ring-1 ring-inset ${item.className}`}>{item.label}</span>;
}

/** "2026-12-27 10:30:00" (UTC de SQLite) → "27 dic, 11:30" en hora de España. */
export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Madrid",
  }).format(new Date(`${value.replace(" ", "T")}Z`));
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-black/15 px-6 py-12 text-center text-sm text-brand-muted">
      {children}
    </div>
  );
}
