/**
 * ============================================================================
 * Casos de clientes — proyectos reales de Yidox Studio
 * ============================================================================
 * Cada caso genera su propia página en /casos/<slug>. Las capturas están en
 * `public/images/casos/`. Sin cifras inventadas: solo lo que se ha construido.
 * ============================================================================
 */
export type CaseImage = {
  src: string;
  alt: string;
  caption: string;
};

export type ClientCase = {
  slug: string;
  client: string;
  sector: string;
  location: string;
  url: string;
  /** Una frase para la tarjeta de la home y la meta description. */
  summary: string;
  /** Título SEO de la página del caso. */
  seoTitle: string;
  services: string[];
  challenge: string;
  solution: { title: string; description: string }[];
  outcome: string[];
  images: CaseImage[];
  /** Aviso bajo las capturas (p. ej. datos de ejemplo). */
  imagesNote?: string;
  tone: "coral" | "teal" | "indigo";
};

export const clientCases: ClientCase[] = [
  {
    slug: "raquel-estilistas",
    client: "Raquel Estilistas",
    sector: "Peluquería",
    location: "Martorell (Barcelona)",
    url: "https://raquelestilista.com",
    summary:
      "Web con reserva online 24 h y un panel de gestión para todo el salón: agenda del equipo, caja, bonos, stock y fichas de clientas.",
    seoTitle: "Caso Raquel Estilistas: web con reservas y software de gestión para peluquería",
    services: ["Página web y SEO", "Reserva online", "Software de gestión a medida", "Asistente con IA"],
    challenge:
      "Las citas entraban por teléfono y por mensaje, y había que apuntarlas a mano mientras se atendía a otras clientas. La caja, los bonos y el stock de productos se llevaban por separado, sin una visión de conjunto del salón.",
    solution: [
      {
        title: "Web propia con reserva online",
        description:
          "Servicios, precios, galería de trabajos, equipo y opiniones. La clienta elige servicio, estilista y hora desde el móvil, sin crear cuenta, y la cita entra directa en la agenda.",
      },
      {
        title: "Asistente con IA en la web",
        description:
          "Responde las dudas habituales sobre servicios y reservas a cualquier hora, sin que nadie del salón tenga que coger el teléfono.",
      },
      {
        title: "Agenda de todo el equipo",
        description:
          "Vista por día y por semana para cada estilista, con los tiempos de pose y aviso de las reservas nuevas que llegan desde la web.",
      },
      {
        title: "Caja, bonos y stock",
        description:
          "Cobro con lector de códigos, bonos de sesiones, ticket impreso o por correo y existencias que bajan con cada venta y avisan cuando algo está bajo mínimo.",
      },
      {
        title: "La web se edita desde el panel",
        description:
          "Titulares, fotos, promociones, preguntas frecuentes y opiniones se cambian desde el mismo panel, sin depender de nadie.",
      },
    ],
    outcome: [
      "Reservas a cualquier hora sin coger el teléfono",
      "Una sola herramienta para agenda, caja, clientas y productos",
      "Fichajes y accesos del equipo en el mismo sistema",
    ],
    images: [
      {
        src: "/images/casos/raquel-web.jpg",
        alt: "Portada de la web de Raquel Estilistas con los próximos huecos libres para reservar",
        caption: "La web muestra los próximos huecos libres y deja reservar en dos toques.",
      },
      {
        src: "/images/casos/raquel-agenda.jpg",
        alt: "Agenda del panel de gestión de Raquel Estilistas con las citas de las tres estilistas",
        caption: "Agenda del equipo, con las reservas nuevas de la web marcadas.",
      },
      {
        src: "/images/casos/raquel-caja.jpg",
        alt: "Pantalla de caja del panel de Raquel Estilistas con bono de clienta y métodos de pago",
        caption: "Caja con bonos, productos y pago con tarjeta, efectivo o Bizum.",
      },
    ],
    imagesNote: "Capturas del sistema real con datos de ejemplo.",
    tone: "coral",
  },
  {
    slug: "nodus-maker",
    client: "Nodus Maker",
    sector: "Impresión 3D y piezas personalizadas",
    location: "Martorell (Barcelona)",
    url: "https://nodusmaker.com",
    summary:
      "Web con diseñador online de piezas personalizadas y un CRM a medida donde cada pedido pasa de la propuesta a la producción.",
    seoTitle: "Caso Nodus Maker: web con diseñador online y CRM de pedidos para impresión 3D",
    services: ["Página web y SEO", "Diseñador online", "CRM a medida", "Gestión de producción"],
    challenge:
      "Los encargos llegaban por la web, Instagram y el correo, cada uno con su conversación. Había que perseguir mensajes sueltos para saber qué quería cada cliente, en qué fase estaba cada pieza y qué quedaba por cobrar.",
    solution: [
      {
        title: "Diseñador online en la web",
        description:
          "El cliente elige la inicial, el nombre, los colores (según las bobinas que hay en stock) y los adornos, y ve una vista previa al momento antes de enviar el pedido.",
      },
      {
        title: "CRM de pedidos",
        description:
          "Cada diseño llega directamente al CRM del taller con todos sus datos. Los pedidos de Instagram o del correo se registran en el mismo sitio.",
      },
      {
        title: "Producción por fases",
        description:
          "Cada pedido avanza por diseño, preparación, impresión y acabado, con fecha de entrega, prioridad e importe pendiente de cobro a la vista.",
      },
      {
        title: "Inventario, finanzas y estadísticas",
        description:
          "Bobinas de filamento, catálogo, clientes, cobros e informes en el mismo panel.",
      },
    ],
    outcome: [
      "Propuesta, pedido y producción en un mismo sitio",
      "El cliente diseña solo y llega con el pedido claro",
      "Los colores agotados no se pueden elegir en la web",
    ],
    images: [
      {
        src: "/images/casos/nodus-web.jpg",
        alt: "Portada de la web de Nodus Maker, estudio de impresión 3D en Martorell",
        caption: "Web de Nodus Maker: regalos y piezas a medida con impresión 3D.",
      },
      {
        src: "/images/casos/nodus-disenador.jpg",
        alt: "Diseñador online de Nodus Maker con la vista previa de una letra infantil personalizada",
        caption: "Diseñador online: nombre, adornos y colores con vista previa al momento.",
      },
      {
        src: "/images/casos/nodus-crm-pedidos.jpg",
        alt: "Lista de pedidos activos en el CRM de Nodus Maker con fase, entrega e importe",
        caption: "CRM del taller: cada pedido con su fase, fecha de entrega y cobro pendiente.",
      },
    ],
    imagesNote: "Capturas reales del sistema con datos de ejemplo.",
    tone: "teal",
  },
  {
    slug: "somtravelers",
    client: "SomTravelers",
    sector: "Blog de viajes",
    location: "Martorell (Barcelona)",
    url: "https://somtravelers.com",
    summary:
      "Web nueva para un blog de viajes: migración desde WordPress sin perder posicionamiento, asistente con IA y newsletter propia.",
    seoTitle: "Caso SomTravelers: migración de WordPress, asistente con IA y newsletter para un blog de viajes",
    services: ["Página web y SEO", "Migración desde WordPress", "Asistente con IA", "Newsletter automatizada"],
    challenge:
      "El blog de David y Gisela funcionaba sobre WordPress, con años de guías y rutas que ya posicionaban en Google. Querían una web más rápida y más bonita sin perder ese tráfico, y una forma de resolver las dudas de sus lectores y de mantener el contacto con ellos.",
    solution: [
      {
        title: "Migración sin perder posicionamiento",
        description:
          "Todo el contenido se trasladó desde WordPress a una web nueva y rápida conservando las mismas direcciones, los enlaces de afiliado y las imágenes.",
      },
      {
        title: "Somi, asistente con IA",
        description:
          "Responde preguntas de los lectores («¿necesito coche en Marruecos?») buscando solo en las guías de SomTravelers, para que las respuestas salgan de su propia experiencia.",
      },
      {
        title: "Newsletter propia",
        description:
          "Lista de suscriptores con datos propios, email de bienvenida y envío mensual automatizado con n8n, sin depender de una plataforma externa.",
      },
      {
        title: "Seguridad y SEO técnico",
        description:
          "Cabeceras de seguridad estrictas, sitemap, RSS y datos estructurados desde el primer día.",
      },
    ],
    outcome: [
      "Las mismas URLs de siempre, ahora en una web más rápida",
      "Lectores atendidos a cualquier hora con el contenido del propio blog",
      "Suscriptores propios y newsletter que se envía sola",
    ],
    images: [
      {
        src: "/images/casos/somtravelers-web.jpg",
        alt: "Portada de la web de SomTravelers con una foto de Xingping al atardecer",
        caption: "Portada de la nueva web de SomTravelers.",
      },
      {
        src: "/images/casos/somtravelers-somi.jpg",
        alt: "Chat de Somi, el asistente con IA de SomTravelers, con preguntas de ejemplo",
        caption: "Somi responde dudas de viaje buscando solo en las guías del blog.",
      },
      {
        src: "/images/casos/somtravelers-destino.jpg",
        alt: "Página del destino Marruecos en la web de SomTravelers",
        caption: "Las páginas de destino conservan sus URLs de siempre.",
      },
    ],
    tone: "indigo",
  },
];

export function getClientCase(slug: string) {
  return clientCases.find((item) => item.slug === slug);
}
