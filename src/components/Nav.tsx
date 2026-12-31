"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { YidoxLogo } from "@/components/YidoxLogo";
import { LOCALES, LOCALE_COOKIE, LOCALE_NAMES, LOCALE_SHORT, localePath, splitLocale, type Locale } from "@/i18n/config";
import type { UiText } from "@/i18n/ui";

type NavText = UiText["nav"];

// `wide`: solo en pantallas anchas (xl) y en el menú del móvil; así el menú del ordenador cabe en una línea.
const NAV_ITEMS: { href: string; key: keyof NavText; to?: string; wide?: boolean; mobileOnly?: boolean }[] = [
  { href: "#servicios", key: "whatWeDo" },
  { href: "#como-funciona", key: "howItWorks", wide: true },
  { href: "#clientes", key: "clients" },
  { href: "#precios", key: "pricing" },
  { href: "#proceso", key: "process", wide: true },
  // El blog es una página propia; "#blog" solo sirve para marcarlo al pasar por su sección en la portada.
  { href: "#blog", key: "blog", to: "/blog" },
  // En el ordenador ya está el botón «Contacta».
  { href: "#contacto", key: "contact", mobileOnly: true },
];

/** Recuerda el idioma elegido (la portada lo usa para abrirse en él). */
function rememberLocale(lang: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
}

function LanguageSwitcher({ lang, path, label, className = "", onDark = false }: { lang: Locale; path: string; label: string; className?: string; onDark?: boolean }) {
  return (
    <nav aria-label={label} className={`flex items-center gap-1 text-xs font-semibold ${className}`}>
      {LOCALES.map((item) => (
        <a
          key={item}
          href={localePath(item, path)}
          hrefLang={item}
          lang={item}
          onClick={() => rememberLocale(item)}
          aria-current={item === lang ? "true" : undefined}
          title={LOCALE_NAMES[item]}
          className={`flex h-8 min-w-8 items-center justify-center rounded-full px-2 transition-colors ${
            item === lang
              ? onDark
                ? "bg-white text-brand-ink"
                : "bg-brand-ink text-brand-paper"
              : onDark
                ? "text-white/60 hover:text-white"
                : "text-brand-muted hover:text-brand-ink"
          }`}
        >
          <span className="sr-only">{LOCALE_NAMES[item]}</span>
          <span aria-hidden="true">{LOCALE_SHORT[item]}</span>
        </a>
      ))}
    </nav>
  );
}

export function Nav({ lang, t }: { lang: Locale; t: NavText }) {
  const pathname = usePathname();
  const path = splitLocale(pathname).path;
  const isHome = path === "/";
  const inBlog = path.startsWith("/blog");
  const NAV_LINKS = NAV_ITEMS.map((item) => ({
    href: item.href,
    label: t[item.key],
    to: item.to ? localePath(lang, item.to) : undefined,
    wide: item.wide,
    mobileOnly: item.mobileOnly,
  }));
  const [activeId, setActiveId] = useState<string>("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // En la home, la cabecera es transparente (y en claro) sobre la portada oscura.
  const solid = !isHome || scrolled || menuOpen;
  const onDark = !solid;
  // Fuera de la home, los anclajes tienen que volver a la página principal.
  const anchor = (hash: string) => (isHome ? hash : localePath(lang, `/${hash}`));

  useEffect(() => {
    const sections = NAV_ITEMS.map((link) => document.getElementById(link.href.slice(1))).filter(
      (el): el is HTMLElement => Boolean(el)
    );

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [isHome]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    const frame = requestAnimationFrame(onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    // Sin backdrop-filter (desenfoque): Safari en iPhone deja pintado un recuadro al volver
    // arriba cuando la cabecera pasa de desenfocada a transparente. Fondo casi opaco en su lugar.
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${
        solid ? "border-black/10 bg-brand-paper/95" : "border-transparent bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-6 px-6">
        <Link
          href={anchor("#inicio")}
          onClick={() => setMenuOpen(false)}
          aria-label={t.homeLabel}
          className="flex flex-none items-center"
        >
          <YidoxLogo variant={onDark ? "dark" : "light"} tagline={false} className="h-9 w-auto" />
        </Link>

        <ul className="hidden items-center gap-5 lg:flex xl:gap-7">
          {NAV_LINKS.filter((link) => !link.mobileOnly).map((link) => {
            const isActive = (isHome && activeId === link.href.slice(1)) || (Boolean(link.to) && inBlog);
            return (
              <li key={link.href} className={link.wide ? "hidden xl:block" : undefined}>
                <a
                  href={link.to ?? anchor(link.href)}
                  className={`relative whitespace-nowrap py-2 text-sm font-medium transition-colors duration-200 ${
                    onDark
                      ? isActive
                        ? "text-white"
                        : "text-white/70 hover:text-white"
                      : isActive
                        ? "text-brand-ink"
                        : "text-brand-muted hover:text-brand-ink"
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute -bottom-0.5 left-0 h-0.5 w-full bg-brand-accent transition-opacity duration-200 ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                    aria-hidden="true"
                  />
                </a>
              </li>
            );
          })}
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          <LanguageSwitcher lang={lang} path={path} label={t.language} onDark={onDark} />
          <a
            href={anchor("#contacto")}
            className="whitespace-nowrap rounded-full bg-brand-accent px-5 py-2 text-sm font-semibold text-brand-ink transition-colors duration-200 hover:bg-brand-accent-dark"
          >
            {t.contactButton}
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? t.closeMenu : t.openMenu}
          className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 lg:hidden"
        >
          <span
            className={`h-0.5 w-6 ${onDark ? "bg-white" : "bg-brand-ink"} transition-transform duration-200 ${
              menuOpen ? "translate-y-2 rotate-45" : ""
            }`}
          />
          <span
            className={`h-0.5 w-6 ${onDark ? "bg-white" : "bg-brand-ink"} transition-opacity duration-200 ${
              menuOpen ? "opacity-0" : "opacity-100"
            }`}
          />
          <span
            className={`h-0.5 w-6 ${onDark ? "bg-white" : "bg-brand-ink"} transition-transform duration-200 ${
              menuOpen ? "-translate-y-2 -rotate-45" : ""
            }`}
          />
        </button>
      </nav>

      {menuOpen && (
        <div id="mobile-menu" className="border-t border-black/10 px-6 pb-8 pt-4 lg:hidden">
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.to ?? anchor(link.href)}
                  onClick={() => setMenuOpen(false)}
                  className={`block rounded-lg px-3 py-3 text-base font-medium ${
                    (isHome && activeId === link.href.slice(1)) || (Boolean(link.to) && inBlog) ? "text-brand-ink" : "text-brand-muted"
                  }`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={anchor("#contacto")}
            onClick={() => setMenuOpen(false)}
            className="mt-4 flex items-center justify-center rounded-full bg-brand-accent px-5 py-3 text-sm font-semibold text-brand-ink"
          >
            {t.contactButton}
          </a>
          <LanguageSwitcher lang={lang} path={path} label={t.language} className="mt-5 justify-center" />
        </div>
      )}
    </header>
  );
}
