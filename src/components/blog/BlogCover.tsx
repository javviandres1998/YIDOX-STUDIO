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
      {/* Degradados en vez de filter: blur (Safari en iPhone pinta mal los desenfoques grandes) */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage: `radial-gradient(circle at 92% 8%, ${color}80 0%, ${color}00 55%), radial-gradient(circle at 5% 110%, #6366F14D 0%, #6366F100 45%)`,
        }}
      />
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
