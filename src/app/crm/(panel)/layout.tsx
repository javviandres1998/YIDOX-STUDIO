import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { YidoxLogo } from "@/components/YidoxLogo";
import { CrmNav } from "@/components/crm/CrmNav";
import { logoutAction } from "@/app/crm/actions";

/**
 * Marco del CRM. Cada página comprueba la sesión por su cuenta (requireUser):
 * el layout solo pinta el menú y el usuario.
 */
export default async function PanelLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  let newLeads = 0;
  if (user) {
    const db = await getDb();
    const row = await db.prepare("SELECT COUNT(*) AS total FROM leads WHERE status = 'nuevo'").first<{ total: number }>();
    newLeads = row?.total ?? 0;
  }

  return (
    <div>
      <aside className="sticky top-0 z-30 flex flex-col gap-4 bg-brand-ink px-4 py-4 lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:gap-8 lg:overflow-y-auto lg:px-5 lg:py-7">
        <div className="flex items-center justify-between gap-4">
          <Link href="/crm" aria-label="Inicio del CRM">
            <YidoxLogo variant="dark" layout="horizontal" tagline={false} className="h-8 w-auto" />
          </Link>
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-brand-teal">
            CRM
          </span>
        </div>
        <CrmNav badges={{ solicitudes: newLeads }} />
        {user && (
          <div className="mt-auto hidden border-t border-white/10 pt-5 lg:block">
            <p className="truncate text-xs text-white/50">{user.email}</p>
            <div className="mt-3 flex items-center justify-between">
              <a href="/" target="_blank" rel="noopener" className="text-sm text-white/70 hover:text-white">
                Ver la web ↗
              </a>
              <form action={logoutAction}>
                <button className="text-sm text-white/50 hover:text-brand-accent">Salir</button>
              </form>
            </div>
          </div>
        )}
      </aside>
      <main className="min-w-0 px-5 py-8 sm:px-8 lg:ml-64 lg:px-12 lg:py-10">{children}</main>
    </div>
  );
}
