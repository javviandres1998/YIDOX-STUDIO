import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getPaymentsFor, getProject, getProjectTasks, getSubscriptionsFor, type StoredFile } from "@/lib/gestion-db";
import { PROJECT_PHASES, daysBetween, projectPhase } from "@/data/gestion";
import { todayInSpain } from "@/lib/seasons";
import { formatMoney } from "@/lib/quote";
import {
  addTaskAction,
  deleteFileAction,
  deleteProjectAction,
  deleteTaskAction,
  setProjectPhaseAction,
  toggleTaskAction,
  updateProjectAction,
} from "@/app/crm/actions";
import { PageHeader, Panel, Pill, Progress, formatDate } from "@/components/crm/ui";
import { RequestReview } from "@/components/crm/RequestReview";
import { getLastReviewRequest } from "@/lib/reviews";
import { PaymentList, SubscriptionList } from "@/components/crm/Payments";
import { FileUpload } from "@/components/crm/FileUpload";
import { ConfirmButton } from "@/components/crm/ConfirmButton";

export const metadata = { title: "Proyecto" };

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const projectId = Number(id);
  if (!Number.isInteger(projectId)) notFound();
  const project = await getProject(projectId);
  if (!project) notFound();

  const db = await getDb();
  const [tasks, payments, subscriptions, files, contact, lastReview] = await Promise.all([
    getProjectTasks(projectId),
    getPaymentsFor("project_id", projectId),
    getSubscriptionsFor("project_id", projectId),
    db
      .prepare("SELECT id, name, kind, size, created_at, payment_id FROM files WHERE project_id = ? AND payment_id IS NULL ORDER BY created_at DESC")
      .bind(projectId)
      .all<StoredFile>(),
    db.prepare("SELECT email, phone FROM clients WHERE id = ?").bind(project.client_id).first<{ email: string | null; phone: string | null }>(),
    getLastReviewRequest(project.client_id),
  ]);

  const today = todayInSpain();
  const phase = projectPhase(project.phase);
  const phaseIndex = PROJECT_PHASES.findIndex((item) => item.id === project.phase);
  const delivered = project.phase === "entregado";
  const overdue = !delivered && project.due_date && project.due_date < today;
  const paid = payments.filter((payment) => payment.status === "cobrado").reduce((sum, payment) => sum + payment.amount, 0);
  const total = payments.reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <>
      <PageHeader
        back={{ href: "/crm/proyectos", label: "Proyectos" }}
        eyebrow={
          <span className="flex items-center gap-2 normal-case tracking-normal">
            <Pill label={phase.label} className={phase.className} dot={phase.dot} />
            <span className={overdue ? "font-semibold text-crm-hot" : ""}>
              {delivered
                ? `Entregado el ${formatDate(project.delivered_at ?? project.updated_at)}`
                : project.due_date
                  ? overdue
                    ? `Retraso de ${daysBetween(project.due_date, today)} días`
                    : `Entrega el ${formatDate(project.due_date)} · faltan ${daysBetween(today, project.due_date)} días`
                  : "Sin fecha de entrega"}
            </span>
          </span>
        }
        title={project.name}
        description={
          <>
            Para{" "}
            <Link href={`/crm/clientes/${project.client_id}`} className="font-medium text-crm-link hover:underline">
              {project.client_name}
            </Link>
            {project.lead_id && (
              <>
                {" · "}
                <Link href={`/crm/embudo/${project.lead_id}`} className="hover:text-crm-text hover:underline">
                  ver la venta
                </Link>
              </>
            )}
          </>
        }
      />

      {/* Fases */}
      <form action={setProjectPhaseAction} className="mb-8 grid grid-cols-2 gap-1.5 rounded-2xl border border-crm-line bg-crm-surface p-1.5 sm:grid-cols-5">
        <input type="hidden" name="id" value={project.id} />
        {PROJECT_PHASES.map((item, index) => {
          const active = item.id === project.phase;
          const past = index < phaseIndex;
          return (
            <button
              key={item.id}
              name="phase"
              value={item.id}
              aria-pressed={active}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors ${
                active ? `${item.className} font-semibold ring-1 ring-inset` : past ? "text-crm-text hover:bg-crm-sunken" : "text-crm-muted hover:bg-crm-sunken hover:text-crm-text"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${past || active ? item.dot : "bg-crm-line"}`} aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </form>
      {!delivered && subscriptions.some((sub) => sub.status === "pendiente") && (
        <p className="-mt-5 mb-8 text-sm text-crm-muted">Al pulsar «Entregado», la cuota empieza a contar y el 50 % final vence ese día.</p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 [&>*]:min-w-0">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Panel title="Tareas" action={<div className="w-40"><Progress done={project.tasks_done} total={project.tasks_total} /></div>}>
            <ul className="-mx-2 flex flex-col">
              {tasks.map((task) => (
                <li key={task.id} className="group flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-crm-sunken">
                  <form action={toggleTaskAction}>
                    <input type="hidden" name="id" value={task.id} />
                    <button
                      aria-label={task.done ? `Desmarcar: ${task.title}` : `Marcar hecha: ${task.title}`}
                      className={`flex h-5 w-5 items-center justify-center rounded-md border text-[11px] transition-colors ${
                        task.done ? "border-brand-teal bg-brand-teal text-brand-ink" : "border-crm-line hover:border-crm-link"
                      }`}
                    >
                      {task.done ? "✓" : ""}
                    </button>
                  </form>
                  <span className={`flex-1 text-sm ${task.done ? "text-crm-muted line-through" : ""}`}>{task.title}</span>
                  <form action={deleteTaskAction} className="opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                    <input type="hidden" name="id" value={task.id} />
                    <button className="text-xs text-crm-muted hover:text-crm-hot" aria-label={`Quitar tarea: ${task.title}`}>
                      Quitar
                    </button>
                  </form>
                </li>
              ))}
            </ul>
            <form action={addTaskAction} className="mt-4 flex gap-2">
              <input type="hidden" name="projectId" value={project.id} />
              <input name="title" required placeholder="Nueva tarea" className="crm-input" aria-label="Nueva tarea" />
              <button className="crm-btn flex-none">Añadir</button>
            </form>
          </Panel>

          <Panel
            title="Cobros del proyecto"
            flush
            action={
              total > 0 ? (
                <span className="text-sm tabular-nums text-crm-muted">
                  Cobrado {formatMoney(paid)} de {formatMoney(total)}
                </span>
              ) : undefined
            }
          >
            <PaymentList payments={payments} empty="Sin cobros. Se crean solos al ganar la venta, o desde la ficha del cliente." />
          </Panel>
        </div>

        <aside className="flex flex-col gap-6">
          {delivered && (
            <Panel title="Opinión del cliente">
              {!lastReview && <p className="mb-3 text-sm text-crm-muted">Proyecto entregado: es el mejor momento para pedirle su opinión.</p>}
              <RequestReview
                clientId={project.client_id}
                projectId={project.id}
                hasEmail={Boolean(contact?.email)}
                hasPhone={Boolean(contact?.phone)}
                last={lastReview}
              />
            </Panel>
          )}

          <Panel title="Datos">
            <form action={updateProjectAction} className="flex flex-col gap-4">
              <input type="hidden" name="id" value={project.id} />
              <label>
                <span className="crm-label">Nombre</span>
                <input name="name" defaultValue={project.name} required className="crm-input" />
              </label>
              <label>
                <span className="crm-label">Fecha de entrega</span>
                <input name="due_date" type="date" defaultValue={project.due_date ?? ""} className="crm-input" />
              </label>
              <label>
                <span className="crm-label">Notas</span>
                <textarea name="notes" rows={4} defaultValue={project.notes ?? ""} placeholder="Accesos pendientes, decisiones, cambios pedidos…" className="crm-input" />
              </label>
              <div>
                <button className="crm-btn">Guardar</button>
              </div>
            </form>
          </Panel>

          <Panel title="Cuota" flush>
            <SubscriptionList subscriptions={subscriptions} />
          </Panel>

          <Panel title="Archivos" action={<FileUpload clientId={project.client_id} projectId={project.id} label="Subir" compact />}>
            {files.results.length === 0 ? (
              <p className="text-sm text-crm-muted">Diseños, textos, contratos… en PDF o imagen.</p>
            ) : (
              <ul className="flex flex-col gap-2 text-sm">
                {files.results.map((file) => (
                  <li key={file.id} className="flex items-center gap-3">
                    <a href={`/crm/archivos/${file.id}`} target="_blank" rel="noopener" className="min-w-0 flex-1 truncate text-crm-link hover:underline">
                      {file.name}
                    </a>
                    <form action={deleteFileAction}>
                      <input type="hidden" name="id" value={file.id} />
                      <button className="text-xs text-crm-muted hover:text-crm-hot">Borrar</button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <form action={deleteProjectAction} className="px-1">
            <input type="hidden" name="id" value={project.id} />
            <ConfirmButton message="¿Borrar este proyecto y sus tareas? Los cobros y la cuota se conservan en la ficha del cliente.">Borrar proyecto</ConfirmButton>
          </form>
        </aside>
      </div>
    </>
  );
}
