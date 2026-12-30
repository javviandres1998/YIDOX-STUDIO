"use client";

import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_COOKIE, LOCALE_NAMES, localePath, splitLocale, type Locale } from "@/i18n/config";

/** Enlaces a esta misma página en los otros idiomas (y recuerda el elegido). */
export function FooterLanguages({ lang }: { lang: Locale }) {
  const path = splitLocale(usePathname()).path;
  return (
    <>
      {LOCALES.filter((item) => item !== lang).map((item) => (
        <li key={item}>
          <a
            href={localePath(item, path)}
            hrefLang={item}
            lang={item}
            onClick={() => {
              document.cookie = `${LOCALE_COOKIE}=${item}; path=/; max-age=31536000; samesite=lax`;
            }}
            className="font-medium text-brand-ink transition-colors hover:text-brand-indigo-deep"
          >
            {LOCALE_NAMES[item]}
          </a>
        </li>
      ))}
    </>
  );
}
