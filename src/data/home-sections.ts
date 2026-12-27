/** Secciones de la portada que se pueden ordenar y ocultar desde el CRM (el hero va siempre arriba). */
export const HOME_SECTIONS = [
  { id: "servicios", label: "Qué hacemos" },
  { id: "como-funciona", label: "Cómo funciona (flujo n8n)" },
  { id: "clientes", label: "Clientes y sectores" },
  { id: "precios", label: "Precios" },
  { id: "proceso", label: "Cómo trabajamos" },
  { id: "contacto", label: "Contacto" },
  { id: "equipo", label: "Quién está detrás" },
] as const;

export type HomeSectionId = (typeof HOME_SECTIONS)[number]["id"];
export type HomeSectionSetting = { id: HomeSectionId; visible: boolean };

export const DEFAULT_HOME_SECTIONS: HomeSectionSetting[] = HOME_SECTIONS.map((section) => ({
  id: section.id,
  visible: true,
}));

/** Normaliza lo guardado: quita ids desconocidos y añade al final las secciones nuevas. */
export function normalizeHomeSections(saved: unknown): HomeSectionSetting[] {
  const known = new Set<string>(HOME_SECTIONS.map((section) => section.id));
  const list = Array.isArray(saved) ? saved : [];
  const result: HomeSectionSetting[] = [];
  for (const entry of list) {
    if (entry && typeof entry === "object" && known.has(entry.id) && !result.some((item) => item.id === entry.id)) {
      result.push({ id: entry.id, visible: entry.visible !== false });
    }
  }
  for (const section of HOME_SECTIONS) {
    if (!result.some((item) => item.id === section.id)) result.push({ id: section.id, visible: true });
  }
  return result;
}

export type OfferSetting = {
  enabled: boolean;
  text: string;
  ctaLabel: string;
  href: string;
  /** Último día en que se ve (YYYY-MM-DD) o vacío para no caducar. */
  until: string;
};

export const DEFAULT_OFFER: OfferSetting = {
  enabled: false,
  text: "",
  ctaLabel: "Lo quiero",
  href: "/#contacto",
  until: "",
};

export type BlackFridayDiscounts = Record<"web" | "web-crm" | "completo", number>;

/** Propuesta inicial de descuentos: no se aplica hasta que la apruebas en el CRM. */
export const DEFAULT_BF_DISCOUNTS: BlackFridayDiscounts = { web: 15, "web-crm": 20, completo: 10 };
