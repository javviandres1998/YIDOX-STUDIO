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
    "Yidox Studio es una agencia de inteligencia artificial que ayuda a pequeñas y medianas empresas a automatizar procesos con n8n, además de diseñar páginas web con SEO, y desarrollar SaaS y CRM a medida para ahorrar horas de trabajo cada semana.",
  locale: "es_ES",
  language: "es",
  contact: {
    email: "yidox.studio@gmail.com",
    phone: "+34 717 12 82 99",
    phoneHref: "+34717128299",
    city: "Barcelona",
    region: "Cataluña",
    country: "España",
    countryCode: "ES",
  },
  social: {
    linkedin: "https://www.linkedin.com/in/javier-andrés-lacida-534138232/",
    instagram: "https://www.instagram.com/yidox.studio/",
    // Sin X/Twitter a propósito: Yidox Studio no usa esta red.
  },
  legal: {
    holder: "Javier Andrés Lacida",
    nif: "47894209-K",
    address: "C/ Montserrat, 7, 08760 Martorell (Barcelona), España",
  },
  booking: {
    // Página propia para reservar llamadas (los huecos se eligen en el CRM, apartado «Llamadas»).
    url: "https://yidox-studio.cloud/reservar",
  },
} as const;

export type SiteConfig = typeof siteConfig;
