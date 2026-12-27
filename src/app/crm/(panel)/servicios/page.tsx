import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { createServiceAction, deleteServiceAction, updateServiceAction } from "@/app/crm/actions";
import { PageHeader } from "@/components/crm/ui";
import { ConfirmButton } from "@/components/crm/ConfirmButton";

export const metadata = { title: "Servicios y precios" };

type Service = {
  id: number;
  name: string;
  description: string | null;
  category: string;
  price: number;
  billing: "unico" | "mensual";
  active: number;
};

function ServiceFields({ service }: { service?: Service }) {
  return (
    <>
      <input name="name" required defaultValue={service?.name} placeholder="Nombre del servicio" className="crm-input sm:col-span-2" />
      <input name="category" defaultValue={service?.category} placeholder="Categoría" className="crm-input" list="service-categories" />
      <div className="flex gap-2">
        <input
          name="price"
          inputMode="decimal"
          defaultValue={service?.price ?? ""}
          placeholder="Precio"
          className="crm-input"
          aria-label="Precio sin IVA"
        />
        <select name="billing" defaultValue={service?.billing ?? "unico"} className="crm-input" aria-label="Tipo de pago">
          <option value="unico">€ único</option>
          <option value="mensual">€/mes</option>
        </select>
      </div>
      <input name="description" defaultValue={service?.description ?? ""} placeholder="Descripción corta (sale en el presupuesto)" className="crm-input sm:col-span-4" />
    </>
  );
}

export default async function ServicesPage() {
  await requireUser();
  const db = await getDb();
  const { results } = await db.prepare("SELECT * FROM services ORDER BY category, sort, id").all<Service>();
  const categories = [...new Set(results.map((service) => service.category))];

  return (
    <>
      <PageHeader
        title="Servicios y precios"
        description="El catálogo de la calculadora de presupuestos. Precios sin IVA. Cambiarlos aquí no toca los precios de la web."
      />
      <datalist id="service-categories">
        {categories.map((category) => (
          <option key={category} value={category} />
        ))}
      </datalist>

      {categories.map((category) => (
        <section key={category} className="mb-8">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-brand-muted">{category}</h2>
          <ul className="flex flex-col gap-3">
            {results
              .filter((service) => service.category === category)
              .map((service) => (
                <li key={service.id} className={`crm-card !p-4 ${service.active ? "" : "opacity-60"}`}>
                  <form action={updateServiceAction} className="grid gap-3 sm:grid-cols-4">
                    <input type="hidden" name="id" value={service.id} />
                    <ServiceFields service={service} />
                    <div className="flex flex-wrap items-center gap-4 sm:col-span-4">
                      <label className="flex items-center gap-2 text-sm">
                        <input name="active" type="checkbox" defaultChecked={service.active === 1} className="h-4 w-4 accent-[#ff6b4a]" />
                        Sale en la calculadora
                      </label>
                      <button className="crm-btn !py-1.5">Guardar</button>
                      <span className="flex-1" />
                      <ConfirmButton message={`¿Borrar «${service.name}» del catálogo?`} formAction={deleteServiceAction}>
                        Borrar
                      </ConfirmButton>
                    </div>
                  </form>
                </li>
              ))}
          </ul>
        </section>
      ))}

      <section className="crm-card">
        <h2 className="font-heading text-lg font-medium">+ Añadir servicio</h2>
        <form action={createServiceAction} className="mt-4 grid gap-3 sm:grid-cols-4">
          <ServiceFields />
          <div className="sm:col-span-4">
            <button className="crm-btn-primary">Añadir al catálogo</button>
          </div>
        </form>
      </section>
    </>
  );
}
