/**
 * Datos de negocio centralizados. Todo lo que aún no está confirmado
 * queda marcado con TODO y `null` para que sea fácil de encontrar y sustituir.
 */
export const siteConfig = {
  name: "Yidox Studio",
  shortName: "Yidox",
  domain: "https://yidox-studio.cloud",
  title: "Yidox Studio | Agencia de Inteligencia Artificial para Empresas",
  description:
    "Yidox Studio es una agencia de inteligencia artificial que ayuda a pequeñas y medianas empresas a automatizar procesos, integrar IA en sus herramientas y ahorrar horas de trabajo cada semana con automatizaciones n8n.",
  locale: "es_ES",
  language: "es",
  contact: {
    email: "yidox.studio@gmail.com",
    // TODO: sustituir por el teléfono real cuando esté disponible.
    phone: null as string | null,
    city: "Barcelona",
    region: "Cataluña",
    country: "España",
    countryCode: "ES",
  },
  social: {
    linkedin: "https://www.linkedin.com/in/javier-andrés-lacida-534138232/",
    // TODO: sustituir por el perfil real de Instagram cuando se cree.
    instagram: null as string | null,
    // TODO: sustituir por el perfil real de X (Twitter) cuando se cree.
    x: null as string | null,
  },
  booking: {
    // Enlace de Calendly conectado a la cuenta de Yidox Studio para agendar llamadas.
    url: "https://calendly.com/javviandres1998",
  },
} as const;

export type SiteConfig = typeof siteConfig;
