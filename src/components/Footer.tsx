import { YidoxLogo } from "@/components/YidoxLogo";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { localePath, type Locale } from "@/i18n/config";
import { FooterLanguages } from "@/components/site/FooterLanguages";
import type { Content } from "@/i18n/content";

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

export function Footer({ lang, t }: { lang: Locale; t: Content }) {
  const year = new Date().getFullYear();
  const f = t.ui.footer;
  const href = (path: string) => localePath(lang, path);
  const LEGAL_LINKS = [
    { href: href("/aviso-legal"), label: f.legalNotice },
    { href: href("/privacidad"), label: f.privacy },
    { href: href("/cookies"), label: f.cookies },
  ];

  return (
    <footer className="border-t border-black/10 bg-brand-surface px-6 py-16 text-brand-muted">
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
          <YidoxLogo variant="light" className="h-14 w-auto" />

          <div className="flex items-center gap-5">
            <a
              href={siteConfig.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={f.linkedinLabel}
              className="transition-colors hover:text-brand-indigo-deep"
            >
              <LinkedInIcon />
            </a>
            <a
              href={siteConfig.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={f.instagramLabel}
              className="transition-colors hover:text-brand-indigo-deep"
            >
              <InstagramIcon />
            </a>
          </div>
        </div>

        <nav aria-label={f.navLabel} className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3 lg:grid-cols-5">
          <div>
            <p className="font-heading font-medium text-brand-ink">{f.services}</p>
            <ul className="mt-3 flex flex-col gap-2">
              {t.services.map((service) => (
                <li key={service.slug}>
                  <Link href={href(`/servicios/${service.slug}`)} className="transition-colors hover:text-brand-ink">
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-heading font-medium text-brand-ink">{f.sectors}</p>
            <ul className="mt-3 flex flex-col gap-2">
              {t.sectors.map((sector) => (
                <li key={sector.slug}>
                  <Link href={href(`/sectores/${sector.slug}`)} className="transition-colors hover:text-brand-ink">
                    {sector.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-heading font-medium text-brand-ink">{f.towns}</p>
            <ul className="mt-3 flex flex-col gap-2">
              {t.towns.map((town) => (
                <li key={town.slug}>
                  <Link href={href(`/zonas/${town.slug}`)} className="transition-colors hover:text-brand-ink">
                    {town.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-heading font-medium text-brand-ink">{f.cases}</p>
            <ul className="mt-3 flex flex-col gap-2">
              {t.cases.map((item) => (
                <li key={item.slug}>
                  <Link href={href(`/casos/${item.slug}`)} className="transition-colors hover:text-brand-ink">
                    {item.client}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-heading font-medium text-brand-ink">{f.studio}</p>
            <ul className="mt-3 flex flex-col gap-2">
              <li><Link href={href("/automatizaciones")} className="transition-colors hover:text-brand-ink">{f.automations}</Link></li>
              <li><Link href={href("/blog")} className="transition-colors hover:text-brand-ink">{f.blog}</Link></li>
              <li><Link href={href("/#precios")} className="transition-colors hover:text-brand-ink">{f.pricing}</Link></li>
              <li><Link href={href("/que-necesito")} className="transition-colors hover:text-brand-ink">{f.quiz}</Link></li>
              <li><Link href={href("/guia-automatizacion")} className="transition-colors hover:text-brand-ink">{f.guide}</Link></li>
              <li><Link href={href("/calculadora")} className="transition-colors hover:text-brand-ink">{f.calculator}</Link></li>
              <li><Link href={href("/#contacto")} className="transition-colors hover:text-brand-ink">{f.contact}</Link></li>
            </ul>
          </div>
        </nav>

        <div className="h-px w-full bg-black/10" />

        <div className="flex flex-col gap-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.name}. {f.rights}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <FooterLanguages lang={lang} />
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="transition-colors hover:text-brand-ink">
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
