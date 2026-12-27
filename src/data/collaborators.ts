import { siteConfig } from "@/lib/site-config";

/**
 * Tarjeta del fundador en la sección "Quién está detrás". Nodus Maker y
 * SomTravelers ya no salen como colaboradores: aparecen como clientes en
 * `src/data/cases.ts` (sus logos siguen en `public/images/collaborators/`).
 */
export type TeamMember = {
  /** Texto pequeño sobre el nombre. */
  label: string;
  name: string;
  role: string;
  description: string;
  url: string;
  linkLabel: string;
  /** `null` = se pinta el logo de Yidox Studio en SVG. */
  logo: { src: string; width: number; height: number } | null;
  tone: "coral" | "teal" | "indigo";
};

export const founder: TeamMember = {
  label: "Yidox Studio",
  name: "Javier Andrés Lacida",
  role: "Fundador · Automatización e IA",
  description:
    "Diseña y construye las automatizaciones, los agentes de IA y el software de cada proyecto. Es tu interlocutor directo de principio a fin.",
  url: siteConfig.social.linkedin,
  linkLabel: "Ver perfil",
  logo: null,
  tone: "coral",
};
