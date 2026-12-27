import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { addUserAction, logoutAction, removeUserAction } from "@/app/crm/actions";
import { PageHeader } from "@/components/crm/ui";
import { ConfirmButton } from "@/components/crm/ConfirmButton";
import { ChangePasswordForm } from "@/components/crm/ChangePasswordForm";

export const metadata = { title: "Ajustes" };

export default async function SettingsPage() {
  const user = await requireUser();
  const db = await getDb();
  const { results } = await db
    .prepare("SELECT id, email, name, created_at FROM users ORDER BY created_at")
    .all<{ id: number; email: string; name: string | null; created_at: string }>();

  return (
    <>
      <PageHeader title="Ajustes" description="Quién puede entrar al CRM y tu contraseña." />

      <section className="crm-card max-w-2xl">
        <h2 className="font-heading text-lg font-medium">Personas con acceso</h2>
        <ul className="mt-4 divide-y divide-black/5">
          {results.map((member) => (
            <li key={member.id} className="flex items-center gap-4 py-3">
              <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-brand-mist font-heading text-brand-indigo-deep">
                {(member.name || member.email).charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{member.name || member.email}</span>
                {member.name && <span className="block truncate text-sm text-brand-muted">{member.email}</span>}
              </span>
              {member.id === user.id ? (
                <span className="text-sm text-brand-muted">Tú</span>
              ) : (
                <form action={removeUserAction}>
                  <input type="hidden" name="id" value={member.id} />
                  <ConfirmButton message={`¿Quitar el acceso a ${member.email}?`}>Quitar acceso</ConfirmButton>
                </form>
              )}
            </li>
          ))}
        </ul>

        <form action={addUserAction} className="mt-6 flex flex-col gap-3 border-t border-black/5 pt-6 sm:flex-row">
          <input name="name" placeholder="Nombre" className="crm-input sm:w-40" />
          <input name="email" type="email" required placeholder="email@colaborador.com" className="crm-input flex-1" />
          <button className="crm-btn-primary flex-none">Dar acceso</button>
        </form>
        <p className="mt-3 text-xs text-brand-muted">
          La persona entra en /crm/login, pulsa «Crear cuenta» con ese email y elige su contraseña.
        </p>
      </section>

      <section className="crm-card mt-6 max-w-2xl">
        <h2 className="font-heading text-lg font-medium">Tu contraseña</h2>
        <ChangePasswordForm email={user.email} />
      </section>

      <form action={logoutAction} className="mt-8">
        <button className="crm-btn">Cerrar sesión</button>
      </form>
    </>
  );
}
