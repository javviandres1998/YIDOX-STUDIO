"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CommandPalette } from "@/components/crm/CommandPalette";
import { ThemeToggle } from "@/components/crm/ThemeToggle";
import type { CrmTheme } from "@/lib/crm-theme";

const ICONS: Record<string, React.ReactNode> = {
  inicio: <path d="M3 10.5 12 4l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  embudo: <path d="M3 4h18l-7 8.5V19l-4 2v-8.5z" />,
  clientes: <path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 4.15a3.5 3.5 0 0 1 0 6.7" />,
  presupuestos: <path d="M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21zM10 8h4M10 12h4M10 16h2" />,
  proyectos: <path d="M4 7h16v12H4zM9 7V5h6v2M4 12h16" />,
  cuotas: <path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" />,
  cobros: <path d="M3 7h18v10H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 10v.01M18 14v.01" />,
  visitas: <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />,
  web: <path d="M3 5h18v14H3zM3 9h18M7 7h.01M10 7h.01" />,
  prospeccion: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01" />,
  opiniones: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  blog: <path d="M5 4h10l4 4v12H5zM15 4v4h4M8 12h8M8 16h6" />,
  textos: <path d="M4 5h9M8.5 5v14M14 11h6M17 11v8M3 19h4M15 19h4" />,
  descargas: <path d="M12 4v11m0 0-4-4m4 4 4-4M5 19h14" />,
  buscar: <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />,
  llamadas: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  fechas: <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M9 15l2 2 4-4" />,
  servicios: <path d="M4 6h16M4 12h16M4 18h10" />,
  ajustes: <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1c.6.5 1.3.9 2 1.2L10 21h4l.5-2.6c.7-.3 1.4-.7 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z" />,
};

type NavLink = { href: string; label: string; icon: string };

export const CRM_GROUPS: { label?: string; links: NavLink[] }[] = [
  { links: [{ href: "/crm", label: "Inicio", icon: "inicio" }] },
  {
    label: "Ventas",
    links: [
      { href: "/crm/prospeccion", label: "Prospección", icon: "prospeccion" },
      { href: "/crm/descargas", label: "Descargas", icon: "descargas" },
      { href: "/crm/embudo", label: "Embudo", icon: "embudo" },
      { href: "/crm/llamadas", label: "Llamadas", icon: "llamadas" },
      { href: "/crm/clientes", label: "Clientes", icon: "clientes" },
      { href: "/crm/presupuestos", label: "Presupuestos", icon: "presupuestos" },
    ],
  },
  {
    label: "Gestión",
    links: [
      { href: "/crm/proyectos", label: "Proyectos", icon: "proyectos" },
      { href: "/crm/cuotas", label: "Cuotas", icon: "cuotas" },
      { href: "/crm/cobros", label: "Cobros", icon: "cobros" },
    ],
  },
  {
    label: "Mi web",
    links: [
      { href: "/crm/visitas", label: "Visitas", icon: "visitas" },
      { href: "/crm/web", label: "Ofertas y secciones", icon: "web" },
      { href: "/crm/textos", label: "Textos e idiomas", icon: "textos" },
      { href: "/crm/opiniones", label: "Opiniones", icon: "opiniones" },
      { href: "/crm/blog", label: "Blog", icon: "blog" },
      { href: "/crm/fechas", label: "Fechas especiales", icon: "fechas" },
    ],
  },
  {
    label: "Configuración",
    links: [
      { href: "/crm/servicios", label: "Servicios y precios", icon: "servicios" },
      { href: "/crm/ajustes", label: "Cuenta y avisos", icon: "ajustes" },
    ],
  },
];

function Icon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-[18px] w-[18px] flex-none ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

export function CrmNav({
  badges,
  logo,
  footer,
  theme,
}: {
  badges: Record<string, number>;
  logo: React.ReactNode;
  footer: React.ReactNode;
  theme: CrmTheme;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const isActive = (href: string) => (href === "/crm" ? pathname === "/crm" : pathname.startsWith(href));

  // ⌘K / Ctrl+K abre el buscador desde cualquier pantalla del CRM.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearching((value) => !value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pages = CRM_GROUPS.flatMap((group) => group.links.map((link) => ({ href: link.href, label: link.label })));

  return (
    <>
      <CommandPalette open={searching} onClose={() => setSearching(false)} pages={pages} />

      {/* Barra superior en móvil */}
      <div className="flex items-center justify-between gap-4 lg:hidden">
        {logo}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearching(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white/80 ring-1 ring-white/15 hover:bg-white/10"
          >
            <span className="sr-only">Buscar</span>
            <Icon name="buscar" className="!h-5 !w-5" />
          </button>
          <ThemeToggle initial={theme} compact />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="crm-nav"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white/80 ring-1 ring-white/15 hover:bg-white/10"
          >
            <span className="sr-only">{open ? "Cerrar menú" : "Abrir menú"}</span>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      <div className="hidden lg:block">{logo}</div>

      <button
        type="button"
        onClick={() => setSearching(true)}
        className="hidden items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/50 ring-1 ring-white/10 transition-colors hover:bg-white/5 hover:text-white lg:flex"
      >
        <Icon name="buscar" />
        <span className="flex-1 text-left">Buscar…</span>
        <kbd className="rounded border border-white/15 px-1.5 text-[11px] text-white/40">⌘K</kbd>
      </button>

      <nav id="crm-nav" aria-label="CRM" className={`${open ? "flex" : "hidden"} flex-col gap-5 pb-2 lg:flex lg:pb-0`}>
        {CRM_GROUPS.map((group, index) => (
          <div key={group.label ?? index} className="flex flex-col gap-0.5">
            {group.label && <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/35">{group.label}</p>}
            {group.links.map((link) => {
              const active = isActive(link.href);
              const badge = badges[link.icon] ?? 0;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                    active ? "bg-white/[0.09] font-medium text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {active && <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-brand-accent" aria-hidden="true" />}
                  <Icon name={link.icon} className={active ? "text-brand-accent" : ""} />
                  <span className="whitespace-nowrap">{link.label}</span>
                  {badge > 0 && (
                    <span className="ml-auto min-w-5 rounded-full bg-brand-accent px-1.5 py-0.5 text-center text-[11px] font-bold leading-none text-brand-ink">
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
        <div className="lg:hidden">{footer}</div>
      </nav>

      <div className="mt-auto hidden flex-col gap-4 lg:flex">
        <ThemeToggle initial={theme} />
        {footer}
      </div>
    </>
  );
}
