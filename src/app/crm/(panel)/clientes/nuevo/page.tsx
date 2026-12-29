import { requireUser } from "@/lib/auth";
import { LEAD_SOURCES } from "@/data/crm";
import { createClientAction } from "@/app/crm/actions";
import { PageHeader, Panel } from "@/components/crm/ui";
import { ClientFields } from "@/components/crm/ClientFields";

export const metadata = { title: "Nuevo cliente" };

export default async function NewClientPage() {
  await requireUser();
  return (
    <>
      <PageHeader
        back={{ href: "/crm/clientes", label: "Clientes" }}
        title="Nuevo cliente"
        description="Para alguien que te ha llamado, escrito por WhatsApp o conocido en persona. Si ya sabes qué necesita, se abre también la oportunidad en el embudo."
      />
      <form action={createClientAction} className="grid max-w-5xl gap-6 lg:grid-cols-5">
        <Panel title="Datos" className="lg:col-span-3">
          <ClientFields />
        </Panel>
        <Panel title="Oportunidad (opcional)" className="lg:col-span-2">
          <div className="flex flex-col gap-4">
            <label>
              <span className="crm-label">Qué necesita</span>
              <textarea name="need" rows={3} placeholder="Ej.: Web nueva con reservas y recordatorios por WhatsApp" className="crm-input" />
            </label>
            <label>
              <span className="crm-label">Título corto</span>
              <input name="title" placeholder="Ej.: Web + CRM" className="crm-input" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label>
                <span className="crm-label">Pago único (€)</span>
                <input name="value_once" type="number" min="0" step="0.01" className="crm-input" />
              </label>
              <label>
                <span className="crm-label">Cuota (€/mes)</span>
                <input name="value_monthly" type="number" min="0" step="0.01" className="crm-input" />
              </label>
            </div>
            <label>
              <span className="crm-label">Cómo llegó</span>
              <select name="source" defaultValue="llamada" className="crm-input">
                {LEAD_SOURCES.filter((source) => source.id !== "web").map((source) => (
                  <option key={source.id} value={source.id}>
                    {source.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </Panel>
        <div className="lg:col-span-5">
          <button className="crm-btn-primary">Guardar cliente</button>
        </div>
      </form>
    </>
  );
}
