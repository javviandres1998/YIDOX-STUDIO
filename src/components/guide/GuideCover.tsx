import type { UiText } from "@/i18n/ui";

/** Portada de la guía dibujada con CSS (sin blur: en iPhone pinta recuadros blancos). */
export function GuideCover({ t, className = "" }: { t: UiText["guide"]; className?: string }) {
  return (
    <div
      className={`relative aspect-[210/297] w-full overflow-hidden rounded-2xl bg-brand-ink p-[8%] text-brand-paper shadow-2xl shadow-brand-indigo/25 ring-1 ring-black/10 ${className}`}
      style={{
        backgroundImage: [
          "radial-gradient(circle at 15% 10%, rgb(255 107 74 / 0.25), rgb(255 107 74 / 0) 45%)",
          "radial-gradient(circle at 95% 55%, rgb(45 212 191 / 0.18), rgb(45 212 191 / 0) 45%)",
          "radial-gradient(ellipse at 40% 105%, rgb(99 102 241 / 0.32), rgb(99 102 241 / 0) 55%)",
        ].join(", "),
      }}
      aria-hidden="true"
    >
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-center gap-2 font-heading text-[0.6rem] tracking-[0.3em] sm:text-xs">
          <svg viewBox="25 25 160 160" className="h-5 w-5">
            <g fill="none" strokeWidth="18" strokeLinecap="round">
              <path d="M 50 42 L 93 87" stroke="#FF6B4A" />
              <path d="M 160 42 L 117 87" stroke="#2DD4BF" />
              <path d="M 105 168 L 105 110" stroke="#6366F1" />
            </g>
          </svg>
          YIDOX STUDIO
        </div>
        <div>
          <p className="font-heading text-[0.55rem] font-semibold uppercase tracking-[0.25em] text-brand-accent sm:text-[0.65rem]">{t.coverEyebrow}</p>
          <p className="mt-3 font-heading text-xl font-medium leading-tight sm:text-3xl">
            {t.coverTitleStart} <span className="text-brand-accent">{t.coverTitleAccent}</span> {t.coverTitleEnd}
          </p>
        </div>
        <p className="text-[0.55rem] text-brand-paper/70 sm:text-[0.65rem]">{t.coverAuthor}</p>
      </div>
    </div>
  );
}
