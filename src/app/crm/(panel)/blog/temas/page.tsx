import { requireUser } from "@/lib/auth";
import { listTopics, TOPIC_SECTORS } from "@/lib/blog-n8n";
import { EmptyState, PageHeader, Panel, StatCard } from "@/components/crm/ui";
import { TopicForm } from "@/components/crm/TopicForm";
import { TopicRow } from "@/components/crm/TopicRow";

export const metadata = { title: "Temas del blog" };

export default async function BlogTopicsPage() {
  await requireUser();
  const topics = await listTopics();
  const pending = topics.filter((topic) => topic.status === "pendiente");
  const used = topics.filter((topic) => topic.status === "usado");
  const sectorLabel = (id: string | null) => TOPIC_SECTORS.find((sector) => sector.id === id)?.label ?? "General";

  return (
    <>
      <PageHeader
        back={{ href: "/crm/blog", label: "Blog" }}
        eyebrow="Mi web · Blog"
        title="Temas para n8n"
        description="Cada lunes por la mañana n8n coge el primero de la cola, escribe el borrador con datos reales de Yidox y te avisa al móvil. Nunca publica: tú lo revisas y lo publicas."
      />

      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 [&>*]:min-w-0">
        <StatCard label="En la cola" value={pending.length} note={pending.length === 1 ? "1 lunes" : `${pending.length} lunes`} />
        <StatCard label="Ya escritos" value={used.length} note="Borradores creados" />
        <div className="col-span-2 sm:col-span-1">
          <StatCard label="Próximo lunes" value={pending[0] ? `«${pending[0].keyword}»` : "—"} note={pending[0] ? pending[0].title.slice(0, 48) : "Añade temas a la cola"} />
        </div>
      </div>

      <Panel title="Añadir un tema">
        <TopicForm sectors={TOPIC_SECTORS} />
      </Panel>

      <div className="mt-6">
        <Panel title="Cola" flush>
          {pending.length ? (
            <ul className="divide-y divide-crm-line">
              {pending.map((topic, index) => (
                <TopicRow
                  key={topic.id}
                  topic={topic}
                  position={index + 1}
                  isFirst={index === 0}
                  isLast={index === pending.length - 1}
                  sectorLabel={sectorLabel(topic.sector)}
                  sectors={TOPIC_SECTORS}
                />
              ))}
            </ul>
          ) : (
            <div className="p-6">
              <EmptyState>No quedan temas: el lunes n8n no escribirá nada. Añade alguno arriba.</EmptyState>
            </div>
          )}
        </Panel>
      </div>

      {used.length ? (
        <div className="mt-6">
          <Panel title="Ya escritos" flush>
            <ul className="divide-y divide-crm-line">
              {used.map((topic) => (
                <TopicRow key={topic.id} topic={topic} position={null} isFirst isLast sectorLabel={sectorLabel(topic.sector)} sectors={TOPIC_SECTORS} />
              ))}
            </ul>
          </Panel>
        </div>
      ) : null}
    </>
  );
}
