/** Secciones de la portada que se pueden ordenar y ocultar desde el CRM (el hero va siempre arriba). */
export const HOME_SECTIONS = [
  { id: "servicios", label: "Qué hacemos" },
  { id: "como-funciona", label: "Cómo funciona (flujo n8n)" },
  { id: "clientes", label: "Clientes y sectores" },
  { id: "opiniones", label: "Opiniones de clientes" },
  { id: "precios", label: "Precios" },
  { id: "proceso", label: "Cómo trabajamos" },
  { id: "blog", label: "Blog (últimos artículos)" },
  { id: "guia", label: "Guía gratuita (descarga)" },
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
  // Las secciones nuevas entran justo detrás de la que tienen delante en el orden por defecto.
  HOME_SECTIONS.forEach((section, index) => {
    if (result.some((item) => item.id === section.id)) return;
    const previous = index > 0 ? result.findIndex((item) => item.id === HOME_SECTIONS[index - 1].id) : -1;
    result.splice(previous + 1, 0, { id: section.id, visible: true });
  });
  return result;
}

export type OfferSetting = {
  enabled: boolean;
  text: string;
  ctaLabel: string;
  href: string;
  /** Último día en que se ve (YYYY-MM-DD) o vacío para no caducar. */
  until: string;
  /** Textos en catalán e inglés. Si están vacíos, se muestra el texto en español. */
  translations?: Partial<Record<"ca" | "en", { text: string; ctaLabel: string }>>;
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
