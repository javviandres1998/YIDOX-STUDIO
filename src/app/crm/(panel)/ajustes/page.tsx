import { requireUser } from "@/lib/auth";
import { getDb, getEnv } from "@/lib/db";
import { addUserAction, deletePushDeviceAction, logoutAction, removeUserAction } from "@/app/crm/actions";
import { PushSettings } from "@/components/crm/PushSettings";
import { PageHeader, formatDateTime } from "@/components/crm/ui";
import { ConfirmButton } from "@/components/crm/ConfirmButton";
import { ChangePasswordForm } from "@/components/crm/ChangePasswordForm";

export const metadata = { title: "Ajustes" };

export default async function SettingsPage() {
  const user = await requireUser();
  const db = await getDb();
  const { results } = await db
    .prepare("SELECT id, email, name, created_at FROM users ORDER BY created_at")
    .all<{ id: number; email: string; name: string | null; created_at: string }>();
  const devices = await db
    .prepare("SELECT id, device, created_at, last_sent_at FROM push_subscriptions WHERE user_id = ? ORDER BY created_at DESC")
    .bind(user.id)
    .all<{ id: number; device: string | null; created_at: string; last_sent_at: string | null }>();
  const env = await getEnv();

  return (
    <>
      <PageHeader title="Ajustes" description="Quién puede entrar al CRM, tu contraseña y los avisos al móvil." />

      <section className="crm-card max-w-2xl">
        <h2 className="font-heading text-lg font-medium">Personas con acceso</h2>
        <ul className="mt-4 divide-y divide-crm-line">
          {results.map((member) => (
            <li key={member.id} className="flex items-center gap-4 py-3">
              <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-crm-sunken font-heading text-crm-link">
                {(member.name || member.email).charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{member.name || member.email}</span>
                {member.name && <span className="block truncate text-sm text-crm-muted">{member.email}</span>}
              </span>
              {member.id === user.id ? (
                <span className="text-sm text-crm-muted">Tú</span>
              ) : (
                <form action={removeUserAction}>
                  <input type="hidden" name="id" value={member.id} />
                  <ConfirmButton message={`¿Quitar el acceso a ${member.email}?`}>Quitar acceso</ConfirmButton>
                </form>
              )}
            </li>
          ))}
        </ul>

        <form action={addUserAction} className="mt-6 flex flex-col gap-3 border-t border-crm-line pt-6 sm:flex-row">
          <input name="name" placeholder="Nombre" className="crm-input sm:w-40" />
          <input name="email" type="email" required placeholder="email@colaborador.com" className="crm-input flex-1" />
          <button className="crm-btn-primary flex-none">Dar acceso</button>
        </form>
        <p className="mt-3 text-xs text-crm-muted">
          La persona entra en /crm/login, pulsa «Crear cuenta» con ese email y elige su contraseña.
        </p>
      </section>

      <section id="avisos" className="crm-card mt-6 max-w-2xl">
        <h2 className="font-heading text-lg font-medium">Avisos al móvil</h2>
        <p className="mt-1 mb-4 text-sm text-crm-muted">
          Te llega una notificación cuando entra una solicitud por la web y, cada mañana, un resumen si hay cobros vencidos, cuotas por
          renovar o proyectos con retraso. Actívalos en cada móvil u ordenador donde los quieras.
        </p>
        <PushSettings publicKey={env.VAPID_PUBLIC_KEY ?? ""} />
        {devices.results.length > 0 && (
          <ul className="mt-5 divide-y divide-crm-line border-t border-crm-line">
            {devices.results.map((device) => (
              <li key={device.id} className="flex items-center gap-3 py-3 text-sm">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{device.device || "Dispositivo"}</span>
                  <span className="block text-xs text-crm-muted">
                    Desde {formatDateTime(device.created_at)}
                    {device.last_sent_at && ` · último aviso ${formatDateTime(device.last_sent_at)}`}
                  </span>
                </span>
                <form action={deletePushDeviceAction}>
                  <input type="hidden" name="id" value={device.id} />
                  <button className="text-xs text-crm-muted hover:text-crm-hot">Quitar</button>
                </form>
              </li>
            ))}
          </ul>
        )}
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
