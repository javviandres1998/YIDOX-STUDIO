import { siteConfig } from "@/lib/site-config";

/**
 * Tarjetas de la sección "Equipo": el propio estudio y las empresas con las
 * que colabora. Los logos de los colaboradores están en
 * `public/images/collaborators/`.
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

export const collaborators: TeamMember[] = [
  {
    label: "Colaborador",
    name: "Nodus Maker",
    role: "Impresión 3D y piezas personalizadas · Martorell",
    description:
      "Estudio de creación que fabrica regalos, letras decorativas y piezas a medida con impresión 3D. Hemos desarrollado su web y el CRM con el que organizan los pedidos y el trabajo de cada día.",
    url: "https://nodusmaker.com",
    linkLabel: "Visitar nodusmaker.com",
    logo: { src: "/images/collaborators/nodus-maker-logo.png", width: 1000, height: 306 },
    tone: "teal",
  },
  {
    label: "Colaborador",
    name: "SomTravelers",
    role: "Blog de viajes por libre y naturaleza",
    description:
      "Blog de viajes con guías prácticas, rutas en la naturaleza y consejos para organizar escapadas y grandes viajes a tu ritmo.",
    url: "https://somtravelers.com",
    linkLabel: "Visitar somtravelers.com",
    logo: { src: "/images/collaborators/somtravelers-logo.webp", width: 768, height: 595 },
    tone: "indigo",
  },
];
