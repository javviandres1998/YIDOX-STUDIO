/**
 * ============================================================================
 * Páginas por pueblo (/zonas/<slug>)
 * ============================================================================
 * SEO local para el Baix Llobregat. Reglas:
 *  - Sin cifras inventadas: precios de `pricing.ts`, casos reales de `cases.ts`.
 *  - Los tres casos reales son de Martorell: se presentan como tales, nunca
 *    como clientes del pueblo de la página.
 *  - Trabajamos casi todo por llamada y videollamada; en persona si hace falta.
 * ============================================================================
 */
export type Town = {
  slug: string;
  /** Nombre del pueblo tal y como se escribe. */
  name: string;
  seoTitle: string;
  description: string;
  eyebrow: string;
  h1: string;
  intro: string;
  /** Texto propio del pueblo: por qué tiene sentido para sus negocios. */
  local: { title: string; description: string }[];
  /** Sectores que más encajan en el pueblo (slugs de `sectors.ts`). */
  sectorSlugs: string[];
  faqs: { q: string; a: string }[];
  keywords: string[];
  tone: "coral" | "teal" | "indigo";
};

export const towns: Town[] = [
  {
    slug: "martorell",
    name: "Martorell",
    seoTitle: "Agencia de IA en Martorell: webs, CRM y automatizaciones",
    description:
      "Yidox Studio es una agencia de IA de Martorell. Hacemos webs, CRM a medida y automatizaciones con n8n e IA para negocios de Martorell y el Baix Llobregat. Desde 590 €.",
    eyebrow: "Martorell · Baix Llobregat",
    h1: "Agencia de IA en Martorell para negocios que quieren ahorrar horas",
    intro:
      "Estamos en Martorell. Hacemos la web, el CRM y las automatizaciones que quitan trabajo repetitivo a negocios de aquí: mensajes, citas, presupuestos y pedidos. Los tres proyectos reales que puedes ver más abajo son de Martorell.",
    local: [
      {
        title: "Somos de aquí",
        description:
          "Trabajamos desde Martorell. Casi todo se hace por llamada o videollamada para no hacerte perder tiempo, y si hace falta nos vemos en tu negocio.",
      },
      {
        title: "Proyectos reales en el pueblo",
        description:
          "Una peluquería, un estudio de impresión 3D y un blog de viajes de Martorell ya trabajan con lo que hemos construido. Puedes ver qué hicimos en cada caso.",
      },
      {
        title: "Todo en un mismo sitio",
        description:
          "La web, el CRM y las automatizaciones las hace el mismo equipo, así que todo encaja: lo que entra por la web llega al CRM y se contesta solo cuando toca.",
      },
    ],
    sectorSlugs: ["peluquerias", "clinicas-fisioterapia", "inmobiliarias", "distribuidores-industria"],
    faqs: [
      {
        q: "¿Dónde estáis exactamente?",
        a: "En Martorell (Barcelona). Trabajamos sobre todo por llamada y videollamada, y si el proyecto lo necesita vamos a tu negocio.",
      },
      {
        q: "¿Solo hacéis páginas web?",
        a: "No. Hacemos webs, CRM a medida, automatizaciones con n8n y agentes de IA para WhatsApp. Si solo necesitas la web, tienes la página de diseño web en Martorell con el detalle.",
      },
      {
        q: "¿Cuánto cuesta?",
        a: "La web sola empieza en 590 € + 29 €/mes de mantenimiento, la web con CRM en 1.990 € + 69 €/mes y una automatización suelta desde 600 €. Todo sin IVA, y te damos un precio cerrado antes de empezar.",
      },
    ],
    keywords: ["agencia ia martorell", "automatizaciones martorell", "crm martorell", "agencia digital martorell", "inteligencia artificial martorell"],
    tone: "indigo",
  },
  {
    slug: "sant-andreu-de-la-barca",
    name: "Sant Andreu de la Barca",
    seoTitle: "Webs, CRM y automatizaciones en Sant Andreu de la Barca",
    description:
      "Webs, CRM a medida y automatizaciones con IA para negocios y empresas de Sant Andreu de la Barca. Estamos al lado, en Martorell. Desde 590 €.",
    eyebrow: "Sant Andreu de la Barca · Baix Llobregat",
    h1: "Webs, CRM y automatizaciones para negocios de Sant Andreu de la Barca",
    intro:
      "Somos una agencia de IA de Martorell, a un paso de Sant Andreu de la Barca. Ayudamos a comercios, consultas y empresas de polígono a contestar antes, organizar sus clientes y dejar de copiar datos a mano.",
    local: [
      {
        title: "Para empresas de polígono",
        description:
          "Si recibes pedidos por correo o WhatsApp y alguien los pasa a mano al programa de gestión, eso se puede automatizar: el pedido entra solo y tú solo revisas.",
      },
      {
        title: "Para comercios y consultas",
        description:
          "Una web rápida con reservas o formulario, y respuestas automáticas a las preguntas de siempre para no estar pendiente del móvil todo el día.",
      },
      {
        title: "Cerca cuando hace falta",
        description:
          "Casi todo lo hacemos por llamada o videollamada. Como estamos en Martorell, si hace falta vernos en tu negocio, nos acercamos.",
      },
    ],
    sectorSlugs: ["distribuidores-industria", "clinicas-fisioterapia", "peluquerias"],
    faqs: [
      {
        q: "¿Trabajáis con empresas de Sant Andreu de la Barca?",
        a: "Sí. Estamos en Martorell y trabajamos con negocios de todo el Baix Llobregat. Casi todo se hace a distancia y, si hace falta, vamos en persona.",
      },
      {
        q: "Tengo una empresa de distribución, ¿qué podéis automatizar?",
        a: "Lo más habitual es la entrada de pedidos que llegan por correo, avisos de estado a los clientes y recordatorios de cobro. Lo vemos en una llamada y te decimos qué tiene sentido y cuánto cuesta.",
      },
      {
        q: "¿Cuánto cuesta una automatización?",
        a: "Desde 600 € sin IVA por automatización. El precio final depende de las herramientas que haya que conectar, y te lo damos cerrado antes de empezar.",
      },
    ],
    keywords: ["diseño web sant andreu de la barca", "automatizaciones sant andreu de la barca", "crm sant andreu de la barca", "agencia ia baix llobregat"],
    tone: "teal",
  },
  {
    slug: "esparreguera",
    name: "Esparreguera",
    seoTitle: "Webs, CRM y automatizaciones con IA en Esparreguera",
    description:
      "Agencia de IA cerca de Esparreguera: webs, CRM a medida y automatizaciones para que tu negocio conteste antes y pierda menos tiempo. Estamos en Martorell. Desde 590 €.",
    eyebrow: "Esparreguera · Baix Llobregat",
    h1: "Webs y automatizaciones para negocios de Esparreguera",
    intro:
      "Estamos en Martorell, muy cerca de Esparreguera. Hacemos webs que se ven bien en el móvil, CRM para tener a tus clientes ordenados y automatizaciones que contestan, recuerdan citas y avisan por ti.",
    local: [
      {
        title: "Que te encuentren en Google",
        description:
          "Mucha gente busca «cerca de mí» desde el móvil. Una web rápida y una ficha de Google bien hecha ayudan a que te encuentren los vecinos del pueblo y de alrededor.",
      },
      {
        title: "Menos mensajes a mano",
        description:
          "Si tu día se va en contestar WhatsApp, confirmar citas y repetir precios, una parte se puede dejar automática y tú atiendes solo lo que importa.",
      },
      {
        title: "Sin desplazamientos innecesarios",
        description:
          "Trabajamos casi todo por llamada o videollamada. Si hace falta vernos, Esparreguera nos queda al lado.",
      },
    ],
    sectorSlugs: ["peluquerias", "clinicas-fisioterapia", "inmobiliarias"],
    faqs: [
      {
        q: "¿Hacéis webs para negocios de Esparreguera?",
        a: "Sí. Estamos en Martorell y trabajamos con negocios de toda la comarca. La web empieza en 590 € + 29 €/mes de mantenimiento, sin IVA.",
      },
      {
        q: "¿Tengo que ir a vuestra oficina?",
        a: "No. Casi todo se hace por llamada o videollamada. Si en algún momento hace falta vernos, vamos nosotros.",
      },
      {
        q: "¿Cuánto se tarda en tener la web?",
        a: "Una web sola suele estar en 1 o 2 semanas. Con CRM, entre 3 y 4 semanas.",
      },
    ],
    keywords: ["diseño web esparreguera", "pagina web esparreguera", "automatizaciones esparreguera", "agencia ia esparreguera"],
    tone: "coral",
  },
  {
    slug: "abrera",
    name: "Abrera",
    seoTitle: "Webs, CRM y automatizaciones con IA en Abrera",
    description:
      "Webs, CRM a medida y automatizaciones con IA para negocios y empresas de Abrera. Estamos en Martorell, al lado. Precio cerrado antes de empezar.",
    eyebrow: "Abrera · Baix Llobregat",
    h1: "Automatizaciones, CRM y webs para empresas de Abrera",
    intro:
      "Somos una agencia de IA de Martorell, a pocos minutos de Abrera. Conectamos las herramientas que ya usas para que los pedidos, los presupuestos y los mensajes no dependan de copiar y pegar.",
    local: [
      {
        title: "Para empresas industriales y de servicios",
        description:
          "Pedidos que llegan por correo, hojas de cálculo que se actualizan a mano, avisos a clientes: son tareas que se pueden automatizar sin cambiar tu programa de gestión.",
      },
      {
        title: "Un CRM que se adapta a ti",
        description:
          "En vez de un programa genérico lleno de opciones, un CRM con lo que tu equipo usa de verdad: clientes, presupuestos, seguimientos y avisos.",
      },
      {
        title: "Cerca y sin complicaciones",
        description:
          "Casi todo por llamada o videollamada. Si hace falta ver cómo trabajáis en persona, vamos a Abrera.",
      },
    ],
    sectorSlugs: ["distribuidores-industria", "inmobiliarias", "clinicas-fisioterapia"],
    faqs: [
      {
        q: "¿Podéis conectar nuestro programa de gestión?",
        a: "Depende del programa. Si tiene forma de recibir datos (API, correo o importación de archivos), normalmente sí. Lo revisamos en una llamada antes de darte precio.",
      },
      {
        q: "¿Trabajáis con empresas de Abrera?",
        a: "Sí. Estamos en Martorell y trabajamos con negocios de todo el Baix Llobregat, casi siempre a distancia y en persona si hace falta.",
      },
      {
        q: "¿Cuánto cuesta un CRM a medida?",
        a: "El pack Web + CRM empieza en 1.990 € + 69 €/mes de mantenimiento, sin IVA. Si ya tienes web, lo vemos aparte y te damos un precio cerrado.",
      },
    ],
    keywords: ["automatizaciones abrera", "crm abrera", "diseño web abrera", "agencia ia abrera"],
    tone: "indigo",
  },
  {
    slug: "molins-de-rei",
    name: "Molins de Rei",
    seoTitle: "Webs, CRM y automatizaciones con IA en Molins de Rei",
    description:
      "Agencia de IA del Baix Llobregat para negocios de Molins de Rei: webs, CRM a medida y automatizaciones con n8n e IA. Desde 590 €, sin IVA.",
    eyebrow: "Molins de Rei · Baix Llobregat",
    h1: "Webs, CRM y automatizaciones para negocios de Molins de Rei",
    intro:
      "Estamos en Martorell y trabajamos con negocios de todo el Baix Llobregat, también de Molins de Rei. Te ayudamos a tener una web que traiga clientes y a quitarte tareas repetitivas con automatizaciones e IA.",
    local: [
      {
        title: "Para comercios y profesionales",
        description:
          "Una web clara que diga qué haces, cuánto cuesta y cómo contactarte, con reservas o formulario que te llegan al momento.",
      },
      {
        title: "Para inmobiliarias y consultas",
        description:
          "Contestar al momento a quien pregunta por un piso o una cita, y tener cada contacto apuntado en el CRM con su seguimiento.",
      },
      {
        title: "A distancia, y en persona si hace falta",
        description:
          "Casi todo se hace por llamada o videollamada. Si el proyecto lo pide, nos acercamos a Molins de Rei.",
      },
    ],
    sectorSlugs: ["inmobiliarias", "clinicas-fisioterapia", "peluquerias"],
    faqs: [
      {
        q: "¿Trabajáis con negocios de Molins de Rei?",
        a: "Sí. Estamos en Martorell y trabajamos con todo el Baix Llobregat. Casi todo se hace a distancia y, si hace falta, vamos en persona.",
      },
      {
        q: "¿Qué es lo primero que automatizaríais?",
        a: "Normalmente lo que más tiempo te quita cada día: contestar mensajes repetidos, confirmar citas o pasar datos de un sitio a otro. En una llamada de 30 minutos lo vemos.",
      },
      {
        q: "¿Cómo se paga?",
        a: "50 % al empezar y 50 % al entregar. El mantenimiento mensual es obligatorio el primer año. Precios sin IVA.",
      },
    ],
    keywords: ["diseño web molins de rei", "automatizaciones molins de rei", "crm molins de rei", "agencia ia molins de rei"],
    tone: "teal",
  },
];
