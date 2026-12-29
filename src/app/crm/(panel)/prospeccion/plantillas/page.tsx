import { requireUser } from "@/lib/auth";
import { getProspectTemplates } from "@/lib/prospects-db";
import { TEMPLATE_FIELDS, fillTemplate } from "@/data/prospeccion";
import { saveProspectTemplatesAction } from "@/app/crm/actions";
import { PageHeader, Panel } from "@/components/crm/ui";

export const metadata = { title: "Plantillas de prospección" };

const EXAMPLE = { name: "Clínica Dental Sonrisa", contact_name: "Laura Gómez", sector: "Clínica y fisioterapia", city: "Martorell", website: "clinicasonrisa.es" };

export default async function TemplatesPage() {
  await requireUser();
  const templates = await getProspectTemplates();
  return (
    <>
      <PageHeader
        back={{ href: "/crm/prospeccion", label: "Prospección" }}
        title="Plantillas de mensaje"
        description="El texto que se abre al pulsar WhatsApp o Email en cada empresa. Usa los huecos entre llaves y se rellenan solos."
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 [&>*]:min-w-0">
        <form action={saveProspectTemplatesAction} className="crm-card flex flex-col gap-5 lg:col-span-2">
          <label>
            <span className="crm-label">WhatsApp</span>
            <textarea name="whatsapp" rows={5} defaultValue={templates.whatsapp} className="crm-input" />
          </label>
          <label>
            <span className="crm-label">Asunto del email</span>
            <input name="emailSubject" defaultValue={templates.emailSubject} className="crm-input" />
          </label>
          <label>
            <span className="crm-label">Email</span>
            <textarea name="emailBody" rows={14} defaultValue={templates.emailBody} className="crm-input" />
          </label>
          <div>
            <button className="crm-btn-primary">Guardar plantillas</button>
          </div>
        </form>
        <aside className="flex flex-col gap-6">
          <Panel title="Huecos que se rellenan">
            <ul className="flex flex-col gap-1.5 text-sm">
              {TEMPLATE_FIELDS.map((field) => (
                <li key={field} className="flex justify-between gap-3">
                  <code className="text-crm-link">{field}</code>
                  <span className="truncate text-crm-muted">{fillTemplate(field, EXAMPLE) || "—"}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-crm-muted">{"{saludo}"} es «Hola, Laura» si hay persona de contacto, o «Hola» si no.</p>
          </Panel>
          <Panel title="Así queda (WhatsApp)">
            <p className="whitespace-pre-line rounded-xl bg-crm-sunken p-4 text-sm">{fillTemplate(templates.whatsapp, EXAMPLE)}</p>
          </Panel>
          <Panel title="Recuerda">
            <p className="text-xs leading-relaxed text-crm-muted">
              Los emails comerciales sin permiso previo están limitados en España (LSSI): escribe de uno en uno, a empresas, con un mensaje relevante y
              deja siempre la opción de no recibir más. Si alguien te lo pide, márcalo como «Descartado».
            </p>
          </Panel>
        </aside>
      </div>
    </>
  );
}
