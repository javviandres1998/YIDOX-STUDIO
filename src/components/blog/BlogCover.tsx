import { toneColor } from "@/data/blog";

/** Portada automática: el título sobre los colores de Yidox (misma idea que la imagen para redes). */
export function BlogCover({ title, tone, size = "card", className = "" }: { title: string; tone: string; size?: "card" | "hero"; className?: string }) {
  const color = toneColor(tone);
  const hero = size === "hero";
  return (
    <div
      className={`relative isolate flex aspect-[1200/630] flex-col justify-between overflow-hidden rounded-2xl bg-brand-ink text-brand-paper ${hero ? "p-8 sm:p-12" : "p-5 sm:p-6"} ${className}`}
      aria-hidden="true"
    >
      <div className="absolute -right-24 -top-24 -z-10 h-3/4 w-3/4 rounded-full opacity-40 blur-3xl" style={{ backgroundColor: color }} />
      <div className="absolute -bottom-32 -left-16 -z-10 h-2/3 w-1/2 rounded-full bg-brand-indigo opacity-20 blur-3xl" />
      <p className={`font-heading font-medium uppercase tracking-[0.3em] text-brand-paper/60 ${hero ? "text-xs sm:text-sm" : "text-[0.6rem]"}`}>
        Yidox Studio · Blog
      </p>
      <p
        className={`text-balance font-heading font-medium leading-[1.15] tracking-tight ${
          hero ? "text-2xl sm:text-4xl lg:text-[2.6rem]" : "line-clamp-3 text-lg sm:text-xl"
        }`}
      >
        {title}
      </p>
      <div className="flex gap-1.5">
        <span className="h-1 w-8 rounded-full bg-brand-coral" />
        <span className="h-1 w-8 rounded-full bg-brand-teal" />
        <span className="h-1 w-8 rounded-full bg-brand-indigo" />
      </div>
    </div>
  );
}
