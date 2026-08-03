import Image from "next/image";
import { siteConfig } from "@/lib/site-config";

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.61 0 4.28 2.38 4.28 5.47v6.27zM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <path d="M18.9 3H21l-6.5 7.43L22.2 21h-5.94l-4.66-6.1L5.7 21H3.6l6.94-7.94L2.9 3h6.08l4.2 5.58L18.9 3zm-1.04 16.2h1.16L7.2 4.72H5.96l11.9 14.48z" />
    </svg>
  );
}

const LEGAL_LINKS = [
  { href: "/aviso-legal", label: "Aviso legal" },
  { href: "/privacidad", label: "Política de privacidad" },
  { href: "/cookies", label: "Política de cookies" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-brand-ink px-6 py-16 text-gray-400">
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
          <Image
            src="/yidox_studio_logo_dark.svg"
            alt="Yidox Studio"
            width={800}
            height={240}
            className="h-9 w-auto mix-blend-screen"
          />

          <div className="flex items-center gap-5">
            <a
              href={siteConfig.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Yidox Studio en LinkedIn"
              className="transition-colors hover:text-brand-accent"
            >
              <LinkedInIcon />
            </a>
            {/* TODO: sustituir href="#" por el perfil real cuando exista */}
            <span
              aria-label="Instagram de Yidox Studio (próximamente)"
              title="Próximamente"
              className="cursor-not-allowed opacity-40"
            >
              <InstagramIcon />
            </span>
            <span
              aria-label="X (Twitter) de Yidox Studio (próximamente)"
              title="Próximamente"
              className="cursor-not-allowed opacity-40"
            >
              <XIcon />
            </span>
          </div>
        </div>

        <div className="h-px w-full bg-white/10" />

        <div className="flex flex-col gap-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.name}. Todos los derechos reservados.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                {/* Placeholder: crea estas páginas antes de publicar en producción */}
                <a href={link.href} className="transition-colors hover:text-brand-paper">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
