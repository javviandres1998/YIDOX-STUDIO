import "server-only";
import { getDb } from "@/lib/db";
import {
  DEFAULT_HOME_SECTIONS,
  DEFAULT_OFFER,
  normalizeHomeSections,
  type BlackFridayDiscounts,
  type HomeSectionSetting,
  type OfferSetting,
} from "@/data/home-sections";
import { blackFridayRange, pickActiveSeason, todayInSpain, type ActiveSeason, type EffectId, type Season } from "@/lib/seasons";

type SeasonRow = {
  slug: string;
  name: string;
  effect: string;
  start_md: string | null;
  end_md: string | null;
  enabled: number;
};

export function rowToSeason(row: SeasonRow): Season {
  return {
    slug: row.slug,
    name: row.name,
    effect: row.effect as EffectId,
    startMd: row.start_md,
    endMd: row.end_md,
    enabled: row.enabled === 1,
  };
}

export async function readSetting<T>(key: string, fallback: T): Promise<T> {
  const db = await getDb();
  const row = await db.prepare("SELECT value FROM site_settings WHERE key = ?").bind(key).first<{ value: string }>();
  if (!row) return fallback;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return fallback;
  }
}

export async function writeSetting(key: string, value: unknown) {
  const db = await getDb();
  await db
    .prepare(
      "INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at"
    )
    .bind(key, JSON.stringify(value))
    .run();
}

export async function getHomeSections(): Promise<HomeSectionSetting[]> {
  return normalizeHomeSections(await readSetting<unknown>("home_sections", DEFAULT_HOME_SECTIONS));
}

export async function getOffer(): Promise<OfferSetting> {
  return { ...DEFAULT_OFFER, ...(await readSetting<Partial<OfferSetting>>("offer", DEFAULT_OFFER)) };
}

export async function getSeasons(): Promise<Season[]> {
  const db = await getDb();
  const { results } = await db.prepare("SELECT * FROM seasons ORDER BY sort").all<SeasonRow>();
  return results.map(rowToSeason);
}

export type BlackFridayRow = { year: number; discounts: BlackFridayDiscounts; status: "pendiente" | "aprobado" | "rechazado" };

export async function getBlackFriday(year: number): Promise<BlackFridayRow | null> {
  const db = await getDb();
  const row = await db
    .prepare("SELECT year, discounts, status FROM black_friday WHERE year = ?")
    .bind(year)
    .first<{ year: number; discounts: string; status: BlackFridayRow["status"] }>();
  return row ? { year: row.year, discounts: JSON.parse(row.discounts), status: row.status } : null;
}

export type PublicSiteState = {
  sections: HomeSectionSetting[];
  offer: OfferSetting | null;
  season: ActiveSeason | null;
  /** Descuentos de Black Friday aprobados y en vigor hoy (si no, null). */
  discounts: BlackFridayDiscounts | null;
};

const FALLBACK_STATE: PublicSiteState = { sections: DEFAULT_HOME_SECTIONS, offer: null, season: null, discounts: null };

/**
 * Lo que la web pública necesita saber del CRM. Si la base de datos falla,
 * la web se ve como siempre (sin oferta ni tema) en lugar de romperse.
 */
export async function getPublicSiteState(now = new Date()): Promise<PublicSiteState> {
  try {
    const today = todayInSpain(now);
    const [sections, offer, seasons] = await Promise.all([getHomeSections(), getOffer(), getSeasons()]);
    let season = pickActiveSeason(seasons, today);
    let discounts: BlackFridayDiscounts | null = null;

    if (season?.slug === "blackfriday") {
      const range = blackFridayRange(Number(today.slice(0, 4)));
      const bf = await getBlackFriday(Number(range.start.slice(0, 4)));
      // Sin tu aprobación no hay ni descuentos ni porcentajes cayendo.
      if (bf?.status === "aprobado") discounts = bf.discounts;
      else season = pickActiveSeason(seasons.filter((item) => item.slug !== "blackfriday"), today);
    }

    const offerActive = offer.enabled && offer.text.trim() !== "" && (!offer.until || offer.until >= today);
    return { sections, offer: offerActive ? offer : null, season, discounts };
  } catch (error) {
    console.error("[site-state] No se pudo leer la configuración de la web:", error);
    return FALLBACK_STATE;
  }
}
