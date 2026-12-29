"use client";

import { useState } from "react";
import { THEME_COOKIE, type CrmTheme } from "@/lib/crm-theme";

const OPTIONS: { id: CrmTheme; label: string; icon: React.ReactNode }[] = [
  {
    id: "light",
    label: "Claro",
    icon: <path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />,
  },
  { id: "dark", label: "Oscuro", icon: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /> },
  { id: "system", label: "Automático", icon: <path d="M3 5h18v12H3zM8 21h8M12 17v4" /> },
];

function rememberTheme(theme: CrmTheme) {
  document.cookie = `${THEME_COOKIE}=${theme}; path=/crm; max-age=31536000; samesite=lax`;
}

/** Cambia el tema al momento y lo recuerda un año en este navegador. */
export function ThemeToggle({ initial, compact = false }: { initial: CrmTheme; compact?: boolean }) {
  const [theme, setTheme] = useState<CrmTheme>(initial);

  const apply = (next: CrmTheme) => {
    setTheme(next);
    document.querySelector(".crm-root")?.setAttribute("data-theme", next);
    rememberTheme(next);
  };

  if (compact) {
    const next: CrmTheme = theme === "dark" ? "light" : "dark";
    const current = OPTIONS.find((option) => option.id === (theme === "system" ? "dark" : theme))!;
    return (
      <button
        type="button"
        onClick={() => apply(next)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white/80 ring-1 ring-white/15 hover:bg-white/10"
        aria-label={`Cambiar a modo ${next === "dark" ? "oscuro" : "claro"}`}
      >
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          {current.icon}
        </svg>
      </button>
    );
  }

  return (
    <div role="radiogroup" aria-label="Tema del CRM" className="grid grid-cols-3 gap-1 rounded-xl bg-white/5 p-1">
      {OPTIONS.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={theme === option.id}
          title={option.label}
          onClick={() => apply(option.id)}
          className={`flex items-center justify-center rounded-lg py-1.5 transition-colors ${
            theme === option.id ? "bg-white/15 text-white" : "text-white/45 hover:text-white"
          }`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
            {option.icon}
          </svg>
          <span className="sr-only">{option.label}</span>
        </button>
      ))}
    </div>
  );
}
