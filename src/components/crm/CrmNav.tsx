"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ICONS: Record<string, React.ReactNode> = {
  inicio: <path d="M3 10.5 12 4l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  visitas: <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />,
  solicitudes: <path d="M4 4h16v12H7l-3 3zM8 9h8M8 12h5" />,
  presupuestos: <path d="M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21zM10 8h4M10 12h4M10 16h2" />,
  servicios: <path d="M4 6h16M4 12h16M4 18h10" />,
  web: <path d="M3 5h18v14H3zM3 9h18M7 7h.01M10 7h.01" />,
  fechas: <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M9 15l2 2 4-4" />,
  ajustes: <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1c.6.5 1.3.9 2 1.2L10 21h4l.5-2.6c.7-.3 1.4-.7 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z" />,
};

export const CRM_LINKS = [
  { href: "/crm", label: "Inicio", icon: "inicio" },
  { href: "/crm/visitas", label: "Visitas", icon: "visitas" },
  { href: "/crm/solicitudes", label: "Solicitudes", icon: "solicitudes" },
  { href: "/crm/presupuestos", label: "Presupuestos", icon: "presupuestos" },
  { href: "/crm/servicios", label: "Servicios y precios", icon: "servicios" },
  { href: "/crm/web", label: "Mi web", icon: "web" },
  { href: "/crm/fechas", label: "Fechas especiales", icon: "fechas" },
  { href: "/crm/ajustes", label: "Ajustes", icon: "ajustes" },
];

export function CrmNav({ badges }: { badges: Record<string, number> }) {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible" aria-label="CRM">
      {CRM_LINKS.map((link) => {
        const active = link.href === "/crm" ? pathname === "/crm" : pathname.startsWith(link.href);
        const badge = badges[link.icon] ?? 0;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-none items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
              active ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className={`h-5 w-5 flex-none ${active ? "text-brand-accent" : ""}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {ICONS[link.icon]}
            </svg>
            <span className="whitespace-nowrap">{link.label}</span>
            {badge > 0 && (
              <span className="ml-auto rounded-full bg-brand-accent px-2 py-0.5 text-xs font-bold text-brand-ink">{badge}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
