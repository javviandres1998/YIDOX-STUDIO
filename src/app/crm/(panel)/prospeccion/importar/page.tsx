import { requireUser } from "@/lib/auth";
import { listImports } from "@/lib/prospects-db";
import { deleteImportAction } from "@/app/crm/actions";
import { PageHeader, Panel, formatDateTime } from "@/components/crm/ui";
import { ProspectImporter } from "@/components/crm/ProspectImporter";
import { ConfirmButton } from "@/components/crm/ConfirmButton";

export const metadata = { title: "Importar empresas" };

export default async function ImportPage() {
  await requireUser();
  const imports = await listImports();
  return (
    <>
      <PageHeader
        back={{ href: "/crm/prospeccion", label: "Prospección" }}
        title="Importar empresas"
        description="Sube un Excel o CSV (de Google Maps, un directorio, una feria…). Cada empresa recibe una puntuación y entra en «Por contactar»."
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px] [&>*]:min-w-0">
        <ProspectImporter />
        <aside className="flex flex-col gap-6">
          <Panel title="Qué columnas sirven">
            <p className="text-sm leading-relaxed text-crm-muted">
              Solo es obligatorio el <strong className="text-crm-text">nombre</strong>. Cuanto más traiga, mejor puntúa y más fácil es contactar: categoría, web,
              teléfono (móvil para WhatsApp), email, población, nota y nº de reseñas de Google, empleados y persona de contacto.
            </p>
          </Panel>
          <Panel title="Importaciones" flush>
            {imports.length === 0 ? (
              <p className="px-6 py-4 text-sm text-crm-muted">Todavía ninguna.</p>
            ) : (
              <ul className="divide-y divide-crm-line">
                {imports.map((item) => (
                  <li key={item.id} className="px-6 py-3.5 text-sm">
                    <p className="truncate font-medium">{item.filename || "Archivo"}</p>
                    <p className="mt-0.5 text-xs text-crm-muted">
                      {formatDateTime(item.created_at)} · {item.created} nuevas · {item.duplicates} repetidas
                    </p>
                    {item.untouched > 0 && (
                      <form action={deleteImportAction} className="mt-2">
                        <input type="hidden" name="id" value={item.id} />
                        <ConfirmButton
                          message={`¿Borrar las ${item.untouched} empresas de este archivo que aún no has contactado?`}
                          className="text-xs text-crm-muted hover:text-crm-hot"
                        >
                          Deshacer ({item.untouched} sin tocar)
                        </ConfirmButton>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </aside>
      </div>
    </>
  );
}
