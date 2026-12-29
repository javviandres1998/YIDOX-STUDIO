import { requireUser } from "@/lib/auth";
import { getBlackFriday, getPublicSiteState, getSeasons } from "@/lib/site-state";
import { EFFECTS, blackFridayRange, formatIsoDate, mdToDisplay, seasonRange, todayInSpain } from "@/lib/seasons";
import { DEFAULT_BF_DISCOUNTS } from "@/data/home-sections";
import { formatEuros, pricingPlans } from "@/data/pricing";
import { saveBlackFridayAction } from "@/app/crm/actions";
import { PageHeader } from "@/components/crm/ui";
import { SeasonForm } from "@/components/crm/SeasonForm";

export const metadata = { title: "Fechas especiales" };

const EMOJI: Record<string, string> = {
  nieve: "❄️",
  reyes: "👑",
  fuegos: "🎆",
  corazones: "💘",
  rosas: "🌹",
  murcielagos: "🦇",
  porcentajes: "%",
};

export default async function SeasonsPage() {
  await requireUser();
  const today = todayInSpain();
  const year = Number(today.slice(0, 4));
  const [seasons, state] = await Promise.all([getSeasons(), getPublicSiteState()]);

  const bfRange = blackFridayRange(today > blackFridayRange(year).end ? year + 1 : year);
  const bfYear = Number(bfRange.start.slice(0, 4));
  const bf = await getBlackFriday(bfYear);
  const discounts = bf?.discounts ?? DEFAULT_BF_DISCOUNTS;
  const bfStatus = bf?.status ?? "pendiente";

  return (
    <>
      <PageHeader
        title="Fechas especiales"
        description="En estas fechas la web se decora sola. Si dos coinciden, manda la más corta (Nochevieja gana a Navidad). Pulsa «Vista previa» para ver cualquier efecto en la web cuando quieras."
      />

      {state.season && (
        <p className="mb-6 rounded-2xl bg-brand-ink px-5 py-4 text-sm text-brand-paper">
          Ahora mismo la web está en modo <strong className="text-brand-accent">{state.season.name}</strong>.
        </p>
      )}

      <ul className="flex flex-col gap-3">
        {seasons.map((season) => {
          const range = seasonRange(season, today);
          const isActive = state.season?.slug === season.slug;
          return (
            <li key={season.slug} className={`crm-card flex flex-wrap items-center gap-x-6 gap-y-4 ${isActive ? "ring-2 ring-brand-accent" : ""}`}>
              <span className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-crm-sunken text-2xl font-heading text-crm-link" aria-hidden="true">
                {EMOJI[season.effect]}
              </span>
              <div className="min-w-48 flex-1">
                <p className="font-heading text-lg font-medium">
                  {season.name}
                  {isActive && <span className="ml-2 align-middle crm-pill bg-brand-accent text-brand-ink">Activa hoy</span>}
                </p>
                <p className="text-sm text-crm-muted">
                  {EFFECTS[season.effect]}
                  {range && ` · ${isActive ? "hasta el" : "próxima:"} ${isActive ? formatIsoDate(range.end) : `${formatIsoDate(range.start)} – ${formatIsoDate(range.end)}`}`}
                </p>
              </div>
              <SeasonForm
                slug={season.slug}
                enabled={season.enabled}
                start={mdToDisplay(season.startMd)}
                end={mdToDisplay(season.endMd)}
                computed={season.slug === "blackfriday" ? "Cambia cada año: lunes antes del Black Friday → Cyber Monday" : undefined}
              />
              <a href={`/?tema=${season.effect}`} target="_blank" rel="noopener" className="text-sm font-medium text-crm-link hover:underline">
                Vista previa ↗
              </a>
            </li>
          );
        })}
      </ul>

      <section id="black-friday" className="mt-10 overflow-hidden rounded-3xl bg-brand-ink text-brand-paper ring-1 ring-white/10">
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-2xl font-medium">Black Friday {bfYear}</h2>
              <p className="mt-1 text-sm text-brand-paper/70">
                Del {formatIsoDate(bfRange.start)} al {formatIsoDate(bfRange.end)}. Hasta que no lo apruebes, la web no muestra descuentos ni porcentajes.
              </p>
            </div>
            <span
              className={`crm-pill ${
                bfStatus === "aprobado" ? "bg-brand-teal text-brand-ink" : bfStatus === "rechazado" ? "bg-white/15 text-brand-paper" : "bg-brand-accent text-brand-ink"
              }`}
            >
              {bfStatus === "aprobado" ? "Aprobado" : bfStatus === "rechazado" ? "Este año no" : "Pendiente de tu visto bueno"}
            </span>
          </div>

          <form action={saveBlackFridayAction} className="mt-6">
            <input type="hidden" name="year" value={bfYear} />
            <div className="grid gap-3 sm:grid-cols-3">
              {pricingPlans.map((plan) => {
                const value = discounts[plan.id as keyof typeof discounts];
                return (
                  <label key={plan.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                    <span className="block text-sm text-brand-paper/70">{plan.name}</span>
                    <span className="mt-2 flex items-center gap-2">
                      <span className="text-brand-paper/60">−</span>
                      <input
                        name={plan.id}
                        type="number"
                        min={0}
                        max={90}
                        defaultValue={value}
                        className="w-20 rounded-lg bg-crm-surface px-2 py-1.5 text-center font-heading text-xl text-crm-text"
                      />
                      <span className="font-heading text-xl">%</span>
                    </span>
                    <span className="mt-2 block text-xs text-brand-paper/60">
                      {formatEuros(plan.priceFrom)} → {formatEuros(Math.round(plan.priceFrom * (1 - value / 100)))}
                    </span>
                  </label>
                );
              })}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button name="decision" value="aprobar" className="crm-btn-primary">
                Aprobar y aplicar en esas fechas
              </button>
              <button name="decision" value="guardar" className="rounded-full px-4 py-2 text-sm text-brand-paper/80 ring-1 ring-white/20 hover:bg-white/10">
                Guardar sin aprobar
              </button>
              <button name="decision" value="rechazar" className="rounded-full px-4 py-2 text-sm text-brand-paper/60 hover:text-brand-paper">
                Este año no hacemos Black Friday
              </button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
