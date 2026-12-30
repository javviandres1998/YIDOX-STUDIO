import Link from "next/link";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { todayInSpain } from "@/lib/seasons";
import { YidoxLogo } from "@/components/YidoxLogo";
import { CrmNav } from "@/components/crm/CrmNav";
import { THEME_COOKIE, type CrmTheme } from "@/lib/crm-theme";
import { logoutAction } from "@/app/crm/actions";

/**
 * Marco del CRM. Cada página comprueba la sesión por su cuenta (requireUser):
 * el layout solo pinta el menú, el usuario y el tema (claro, oscuro o automático).
 */
export default async function PanelLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [user, cookieStore] = await Promise.all([getCurrentUser(), cookies()]);
  const stored = cookieStore.get(THEME_COOKIE)?.value;
  const theme: CrmTheme = stored === "light" || stored === "dark" ? stored : "system";

  const badges = { embudo: 0, llamadas: 0, cobros: 0, opiniones: 0, prospeccion: 0, blog: 0 };
  if (user) {
    const db = await getDb();
    const row = await db
      .prepare(
        `SELECT (SELECT COUNT(*) FROM leads WHERE status = 'nuevo') AS nuevos,
                (SELECT COUNT(*) FROM payments WHERE status = 'pendiente' AND due_date < ?1) AS vencidos,
                (SELECT COUNT(*) FROM testimonials WHERE status = 'pendiente') AS opiniones,
                (SELECT COUNT(*) FROM prospects WHERE next_action_date IS NOT NULL AND next_action_date <= ?1 AND status NOT IN ('descartado', 'interesado')) AS seguimientos,
                (SELECT COUNT(*) FROM posts WHERE status = 'borrador') AS borradores,
                (SELECT COUNT(*) FROM bookings WHERE status = 'confirmada' AND date = ?1) AS llamadas`
      )
      .bind(todayInSpain())
      .first<{ nuevos: number; vencidos: number; opiniones: number; seguimientos: number; borradores: number; llamadas: number }>();
    badges.embudo = row?.nuevos ?? 0;
    badges.cobros = row?.vencidos ?? 0;
    badges.opiniones = row?.opiniones ?? 0;
    badges.prospeccion = row?.seguimientos ?? 0;
    badges.blog = row?.borradores ?? 0;
    badges.llamadas = row?.llamadas ?? 0;
  }

  const logo = (
    <Link href="/crm" aria-label="Inicio del CRM" className="flex items-center gap-3">
      <YidoxLogo variant="dark" layout="horizontal" tagline={false} className="h-7 w-auto" />
      <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-brand-teal">CRM</span>
    </Link>
  );

  const footer = user ? (
    <div className="border-t border-white/10 pt-4">
      <p className="truncate text-xs text-white/45">{user.email}</p>
      <div className="mt-2.5 flex items-center justify-between">
        <a href="/" target="_blank" rel="noopener" className="text-sm text-white/65 hover:text-white">
          Ver la web ↗
        </a>
        <form action={logoutAction}>
          <button className="text-sm text-white/45 hover:text-brand-accent">Salir</button>
        </form>
      </div>
    </div>
  ) : null;

  return (
    <div className="crm-root min-h-dvh bg-crm-bg text-crm-text" data-theme={theme}>
      <aside className="sticky top-0 z-30 flex flex-col gap-4 border-b border-white/5 bg-brand-ink px-4 py-3 lg:fixed lg:inset-y-0 lg:left-0 lg:w-60 lg:gap-7 lg:overflow-y-auto lg:border-b-0 lg:border-r lg:px-4 lg:py-6">
        <CrmNav badges={badges} logo={logo} footer={footer} theme={theme} />
      </aside>
      <main className="mx-auto min-w-0 max-w-[1400px] px-5 py-8 sm:px-8 lg:ml-60 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
