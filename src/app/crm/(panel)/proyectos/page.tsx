import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listProjects } from "@/lib/gestion-db";
import { getClientOptions } from "@/lib/sales-db";
import { PROJECT_PHASES, PROJECT_TEMPLATES, daysBetween } from "@/data/gestion";
import { pricingPlans } from "@/data/pricing";
import { todayInSpain } from "@/lib/seasons";
import { createProjectAction } from "@/app/crm/actions";
import { EmptyState, PageHeader, Progress, StatCard, shortDate } from "@/components/crm/ui";

export const metadata = { title: "Proyectos" };

export default async function ProjectsPage() {
  await requireUser();
  const [projects, clients] = await Promise.all([listProjects(true), getClientOptions()]);
  const today = todayInSpain();
  const active = projects.filter((project) => project.phase !== "entregado");
  const late = active.filter((project) => project.due_date && project.due_date < today);
  const thisWeek = active.filter((project) => project.due_date && project.due_date >= today && daysBetween(today, project.due_date) <= 7);
  const waiting = active.filter((project) => project.phase === "revision");

  return (
    <>
      <PageHeader
        eyebrow="Gestión"
        title="Proyectos"
        description="Lo que estás haciendo ahora. Al ganar una venta, su proyecto aparece aquí solo, con la lista de tareas del pack. Al marcarlo como entregado empieza a contar la cuota."
        actions={
          <a href="#nuevo-proyecto" className="crm-btn-primary">
            + Nuevo proyecto
          </a>
        }
      />

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="En curso" value={active.length} note="Sin entregar" />
        <StatCard label="Con retraso" value={late.length} note="Fecha de entrega pasada" tone={late.length ? "text-crm-hot" : "text-crm-text"} />
        <StatCard label="Entregas esta semana" value={thisWeek.length} note="Próximos 7 días" tone="text-crm-link" />
        <StatCard label="Esperando al cliente" value={waiting.length} note="En revisión" tone="text-crm-warn" />
      </div>

      {projects.length === 0 ? (
        <EmptyState>Aún no hay proyectos. Aparecerán solos cuando marques una venta como ganada.</EmptyState>
      ) : (
        <div className="-mx-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10">
          <div className="grid min-w-max auto-cols-[minmax(205px,1fr)] grid-flow-col gap-3 xl:min-w-0">
            {PROJECT_PHASES.map((phase) => {
              const column = projects.filter((project) => project.phase === phase.id);
              return (
                <section key={phase.id} aria-label={phase.label} className="flex flex-col rounded-2xl bg-crm-text/[0.035] p-2">
                  <header className="flex items-center gap-2 px-2 pb-3 pt-2">
                    <span className={`h-2 w-2 rounded-full ${phase.dot}`} aria-hidden="true" />
                    <h2 className="text-sm font-semibold">{phase.label}</h2>
                    <span className="rounded-full bg-crm-text/[0.07] px-2 py-0.5 text-xs font-medium tabular-nums text-crm-muted">{column.length}</span>
                    {phase.id === "entregado" && <span className="text-xs text-crm-muted">· 60 días</span>}
                  </header>
                  <ol className="flex min-h-24 flex-col gap-2">
                    {column.map((project) => {
                      const overdue = project.phase !== "entregado" && project.due_date && project.due_date < today;
                      return (
                        <li key={project.id}>
                          <Link
                            href={`/crm/proyectos/${project.id}`}
                            className="block rounded-xl border border-crm-line bg-crm-surface p-3.5 shadow-[var(--crm-shadow)] transition-colors hover:border-crm-link/40"
                          >
                            <p className="truncate text-sm font-semibold">{project.client_name}</p>
                            <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-crm-muted">{project.name}</p>
                            <div className="mt-3">
                              <Progress done={project.tasks_done} total={project.tasks_total} />
                            </div>
                            <p className={`mt-2 text-[11px] ${overdue ? "font-semibold text-crm-hot" : "text-crm-muted"}`}>
                              {project.phase === "entregado"
                                ? `Entregado el ${shortDate(project.delivered_at ?? project.updated_at)}`
                                : project.due_date
                                  ? overdue
                                    ? `Retraso de ${daysBetween(project.due_date, today)} días`
                                    : `Entrega: ${shortDate(project.due_date)}`
                                  : "Sin fecha de entrega"}
                            </p>
                          </Link>
                        </li>
                      );
                    })}
                    {column.length === 0 && (
                      <li className="rounded-xl border border-dashed border-crm-line px-3 py-6 text-center text-xs text-crm-muted">Nada aquí</li>
                    )}
                  </ol>
                </section>
              );
            })}
          </div>
        </div>
      )}

      <details id="nuevo-proyecto" className="crm-card mt-8 max-w-3xl">
        <summary className="cursor-pointer font-heading text-lg font-medium">+ Nuevo proyecto a mano</summary>
        <p className="mt-2 text-sm text-crm-muted">Para trabajos que no han pasado por el embudo. Los cobros y la cuota se añaden desde la ficha del cliente.</p>
        {clients.length === 0 ? (
          <p className="mt-4 text-sm text-crm-muted">
            Primero{" "}
            <Link href="/crm/clientes/nuevo" className="text-crm-link hover:underline">
              crea el cliente
            </Link>
            .
          </p>
        ) : (
          <form action={createProjectAction} className="mt-5 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="crm-label">Cliente</span>
              <select name="clientId" required className="crm-input">
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="crm-label">Nombre del proyecto</span>
              <input name="name" required placeholder="Ej.: Web nueva" className="crm-input" />
            </label>
            <label>
              <span className="crm-label">Lista de tareas</span>
              <select name="pack" defaultValue="otro" className="crm-input">
                {pricingPlans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name} ({PROJECT_TEMPLATES[plan.id]?.tasks.length} tareas)
                  </option>
                ))}
                <option value="otro">Genérica ({PROJECT_TEMPLATES.otro!.tasks.length} tareas)</option>
              </select>
            </label>
            <label>
              <span className="crm-label">Fecha de entrega</span>
              <input name="due_date" type="date" className="crm-input" />
            </label>
            <div className="sm:col-span-2">
              <button className="crm-btn-primary">Crear proyecto</button>
            </div>
          </form>
        )}
      </details>
    </>
  );
}
