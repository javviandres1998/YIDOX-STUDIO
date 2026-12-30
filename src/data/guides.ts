/** Guías gratuitas que se descargan a cambio del email. */
export type Guide = {
  slug: string;
  title: string;
  description: string;
  /** Ruta del PDF dentro de /public. Se genera con contenido/guias/generar-pdf.py. */
  file: string;
  pages: number;
  /** Página de la web donde se pide. */
  landing: string;
};

export const GUIDES: Guide[] = [
  {
    slug: "10-tareas-automatizar",
    title: "10 tareas que tu pyme puede automatizar este año",
    description: "Qué se puede automatizar, cuánto tiempo te devuelve cada tarea y cuánto cuesta ponerlo en marcha.",
    file: "/descargas/guia-10-tareas-automatizar-yidox.pdf",
    pages: 6,
    landing: "/guia-automatizacion",
  },
];

export const MAIN_GUIDE = GUIDES[0];

export function getGuide(slug: string) {
  return GUIDES.find((guide) => guide.slug === slug);
}
