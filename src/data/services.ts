/**
 * ============================================================================
 * Páginas por servicio (/servicios/<slug>)
 * ============================================================================
 * Igual que los sectores: solo casos y automatizaciones reales (`cases.ts`,
 * `automations.ts`) y precios de `pricing.ts`. Sin cifras inventadas.
 * ============================================================================
 */
export type ServicePage = {
  slug: string;
  /** Nombre corto para menús y enlaces. */
  name: string;
  seoTitle: string;
  description: string;
  eyebrow: string;
  h1: string;
  intro: string;
  /** Qué incluye el servicio. */
  includes: { title: string; description: string }[];
  /** Para quién tiene más sentido. */
  forWho: string[];
  /** Precio: un pack de `pricing.ts` o una automatización suelta desde 600 €. */
  price: { kind: "plan"; planId: "web" | "web-crm" | "completo" } | { kind: "automation" };
  caseSlugs: string[];
  automationSlugs: string[];
  faqs: { q: string; a: string }[];
  keywords: string[];
  tone: "coral" | "teal" | "indigo";
};

export const AUTOMATION_PRICE_FROM = 600;

export const servicePages: ServicePage[] = [
  {
    slug: "diseno-web-martorell",
    name: "Diseño web",
    seoTitle: "Diseño de páginas web en Martorell y el Baix Llobregat",
    description:
      "Páginas web a medida para negocios de Martorell, el Baix Llobregat y Barcelona: rápidas, adaptadas al móvil y con SEO local para que te encuentren en Google. Desde 590 €.",
    eyebrow: "Diseño web · Martorell y Baix Llobregat",
    h1: "Diseño web en Martorell para que te encuentren y te escriban",
    intro:
      "Webs a medida, rápidas y pensadas para el móvil, con SEO local para aparecer cuando buscan lo que haces en tu zona. Estamos en Martorell y trabajamos con negocios de todo el Baix Llobregat y Barcelona.",
    includes: [
      {
        title: "Diseño a medida, no una plantilla",
        description: "Una web con tu marca y tu forma de hablar, pensada para que quien entra entienda qué haces y te contacte.",
      },
      {
        title: "Rápida y pensada para el móvil",
        description: "La mayoría de tus clientes te buscarán desde el móvil: la web carga rápido y se usa bien con el dedo.",
      },
      {
        title: "SEO local",
        description: "Ficha de Google optimizada y textos pensados para tu zona, para aparecer cuando buscan tu servicio cerca.",
      },
      {
        title: "Contacto que llega",
        description: "Formulario que llega a tu correo y botón de WhatsApp. Con el pack Web + CRM, las solicitudes entran solas en tu CRM.",
      },
      {
        title: "Dominio, hosting y seguridad",
        description: "Nos encargamos del dominio, el alojamiento y el certificado de seguridad. Tú no tienes que tocar nada técnico.",
      },
      {
        title: "Cambio de web sin perder Google",
        description: "Si ya tienes web, migramos el contenido manteniendo las direcciones, para no perder el posicionamiento que ya tienes.",
      },
    ],
    forWho: [
      "Negocios que todavía no tienen web o que tienen una anticuada",
      "Comercios y servicios que quieren aparecer en Google en su zona",
      "Empresas que reciben pocas solicitudes por la web",
    ],
    price: { kind: "plan", planId: "web" },
    caseSlugs: ["raquel-estilistas", "somtravelers"],
    automationSlugs: [],
    faqs: [
      {
        q: "¿Cuánto cuesta una página web?",
        a: "El pack Web + SEO local parte de 590 € más 29 €/mes de mantenimiento el primer año, sin IVA. Si además necesitas reservas, pedidos o un panel de gestión, el pack Web + CRM a medida parte de 1.990 €. Te damos el precio cerrado antes de empezar.",
      },
      {
        q: "¿Cuánto se tarda en tener la web?",
        a: "Una web del pack Web + SEO local suele estar lista en 1 o 2 semanas desde que tenemos tus textos y fotos.",
      },
      {
        q: "¿Qué incluye la cuota mensual?",
        a: "El alojamiento, el dominio, el certificado de seguridad y el mantenimiento para que la web siga funcionando. Es obligatoria durante el primer año.",
      },
      {
        q: "¿Podré cambiar los textos yo?",
        a: "Con el pack Web + CRM a medida editas textos, fotos y promociones desde tu panel. Con el pack Web + SEO local nos pides los cambios y los hacemos nosotros.",
      },
      {
        q: "¿Solo trabajáis en Martorell?",
        a: "No. Estamos en Martorell y trabajamos con negocios de todo el Baix Llobregat, Barcelona y alrededores. Casi todo se hace en remoto, y si estás cerca nos vemos en persona.",
      },
    ],
    keywords: ["diseño web Martorell", "páginas web Martorell", "diseño web Baix Llobregat", "página web para pymes Barcelona", "SEO local Martorell"],
    tone: "teal",
  },
  {
    slug: "crm-a-medida",
    name: "CRM a medida",
    seoTitle: "CRM a medida para pymes en Barcelona",
    description:
      "Desarrollamos CRM a medida para pymes de Barcelona y alrededores: clientes, pedidos, citas o proyectos como trabajas tú, conectado a tu web y con avisos al móvil. Desde 1.990 €.",
    eyebrow: "Software a medida · CRM",
    h1: "Un CRM hecho a la medida de cómo trabaja tu empresa",
    intro:
      "Clientes, pedidos, citas o proyectos en un solo sitio, organizados como los organizas tú. Conectado a tu web para que las solicitudes entren solas, y con avisos al móvil para que no se te escape nada.",
    includes: [
      {
        title: "Todo tu negocio en un sitio",
        description: "Clientes, oportunidades, pedidos o citas, con su historial completo. Se acabaron los Excel sueltos y los mensajes perdidos.",
      },
      {
        title: "Con tus pasos, no los de otro",
        description: "Las fases, los campos y los estados son los de tu empresa. No tienes que adaptarte a un programa pensado para otros.",
      },
      {
        title: "Conectado a tu web",
        description: "Las solicitudes, reservas o pedidos de la web entran directamente en el CRM, con todos sus datos.",
      },
      {
        title: "Avisos y seguimiento",
        description: "Te avisa al móvil cuando entra algo nuevo y te recuerda los clientes y presupuestos que llevan días sin respuesta.",
      },
      {
        title: "Panel con estadísticas",
        description: "Ventas, pedidos, citas o lo que necesites medir, de un vistazo y sin hacer cuentas en Excel.",
      },
      {
        title: "Desde el ordenador o el móvil",
        description: "Funciona en el navegador, también en el móvil, para consultarlo o apuntar algo desde donde estés.",
      },
    ],
    forWho: [
      "Empresas que llevan clientes y pedidos en Excel, papel o el correo",
      "Negocios a los que un CRM genérico les sobra por todos lados o se les queda corto",
      "Equipos que pierden solicitudes o presupuestos por falta de seguimiento",
    ],
    price: { kind: "plan", planId: "web-crm" },
    caseSlugs: ["nodus-maker", "raquel-estilistas"],
    automationSlugs: ["leads-formulario-crm", "seguimiento-leads-inactivos"],
    faqs: [
      {
        q: "¿Por qué un CRM a medida y no uno de los conocidos?",
        a: "Los CRM genéricos te obligan a adaptarte a ellos y cobran por usuario y por funciones que muchas veces no usas. Uno a medida tiene solo lo que necesitas, con tus pasos y tus nombres, y se conecta a tu web y a tus herramientas.",
      },
      {
        q: "¿Puedo pasar mis clientes de Excel o de otro programa?",
        a: "Sí. Importamos los datos que se puedan exportar de tu sistema actual y revisamos contigo los que estén incompletos.",
      },
      {
        q: "¿Cuánto cuesta un CRM a medida?",
        a: "Va en el pack Web + CRM a medida, desde 1.990 € más 69 €/mes de mantenimiento el primer año, sin IVA, e incluye también la web. Te damos el precio cerrado después de ver cómo trabajas.",
      },
      {
        q: "¿Cuánto se tarda?",
        a: "Lo habitual son 3 o 4 semanas, según lo que necesites. Te damos el plazo con el presupuesto.",
      },
      {
        q: "¿Y si más adelante necesito algo más?",
        a: "Se puede ampliar: como está hecho para ti, añadimos lo que necesites cuando lo necesites.",
      },
    ],
    keywords: ["CRM a medida", "CRM a medida Barcelona", "software a medida pymes", "CRM para pymes", "programa de gestión a medida"],
    tone: "indigo",
  },
  {
    slug: "automatizacion-n8n",
    name: "Automatización con n8n",
    seoTitle: "Automatización de procesos con n8n e IA para empresas",
    description:
      "Automatizamos tareas repetitivas con n8n e inteligencia artificial: emails, pedidos, citas, seguimiento de clientes y avisos, conectados a las herramientas que ya usas. Desde 600 €.",
    eyebrow: "Automatización e IA · n8n",
    h1: "Automatizamos las tareas repetitivas de tu empresa con n8n e IA",
    intro:
      "Conectamos las herramientas que ya usas (correo, WhatsApp, hojas de cálculo, tu CRM o tu programa de gestión) para que las tareas de cada día se hagan solas, sin errores y sin que nadie tenga que acordarse.",
    includes: [
      {
        title: "Conectamos lo que ya usas",
        description: "Gmail, Outlook, WhatsApp, Google Sheets, Calendar, tu web, tu CRM o tu programa de gestión. No tienes que cambiar de herramientas.",
      },
      {
        title: "IA que entiende textos",
        description: "Lee emails, pedidos o documentos, saca los datos importantes y decide qué hacer con ellos, como lo haría una persona.",
      },
      {
        title: "Avisos y resúmenes",
        description: "Te avisa de lo importante y te manda resúmenes automáticos, para que no tengas que ir mirando cada programa.",
      },
      {
        title: "Tú decides en lo importante",
        description: "Donde hace falta criterio, la automatización prepara el trabajo y te pide confirmación antes de enviar o cambiar nada.",
      },
      {
        title: "Diseñado contigo",
        description: "Antes de construir, dibujamos contigo el flujo paso a paso. Sabes en todo momento qué hace y por qué.",
      },
      {
        title: "Medimos y ajustamos",
        description: "Después de ponerla en marcha medimos el tiempo que te ahorra y la ajustamos para que siga mejorando.",
      },
    ],
    forWho: [
      "Empresas que copian datos a mano de un programa a otro",
      "Equipos que contestan los mismos emails o mensajes cada día",
      "Negocios que olvidan seguimientos, recordatorios o cobros",
    ],
    price: { kind: "automation" },
    caseSlugs: [],
    automationSlugs: ["leads-formulario-crm", "seguimiento-leads-inactivos", "recordatorio-visitas-diarias", "seguimiento-post-alta"],
    faqs: [
      {
        q: "¿Qué es n8n?",
        a: "Es una herramienta para conectar aplicaciones y automatizar tareas entre ellas. Se puede instalar en un servidor propio, así que tus datos no tienen por qué pasar por servicios de terceros.",
      },
      {
        q: "¿Tengo que cambiar mis programas?",
        a: "No. Trabajamos con las herramientas que ya usas. Si alguna no permite conectarse, te lo decimos antes de empezar y buscamos alternativas.",
      },
      {
        q: "¿Cuánto cuesta una automatización?",
        a: "Una automatización suelta parte de 600 €, sin IVA. El precio final depende de las herramientas que haya que conectar y de lo que tenga que hacer. Te damos el precio cerrado antes de empezar.",
      },
      {
        q: "¿Qué pasa si algo falla?",
        a: "Montamos las automatizaciones para que avisen cuando algo no va bien, y las revisamos. En lo delicado, nada se envía sin tu confirmación.",
      },
      {
        q: "¿Por dónde empiezo?",
        a: "Por una sola tarea: la que más tiempo te quita o la que más clientes te hace perder. Nuestra guía gratuita «10 tareas que tu pyme puede automatizar» te ayuda a elegirla.",
      },
    ],
    keywords: ["automatización n8n", "automatizar procesos empresa", "automatización con IA", "consultor n8n Barcelona", "automatizar tareas repetitivas"],
    tone: "coral",
  },
  {
    slug: "agentes-ia-whatsapp",
    name: "Agentes de IA para WhatsApp",
    seoTitle: "Agente de IA para WhatsApp que atiende y reserva 24 h",
    description:
      "Agentes de inteligencia artificial que contestan tu WhatsApp al momento, a cualquier hora: resuelven dudas, reservan citas y pasan los datos a tu CRM. Para pymes de Barcelona y alrededores.",
    eyebrow: "Automatización e IA · Agentes de IA",
    h1: "Un agente de IA que contesta tu WhatsApp al momento, a cualquier hora",
    intro:
      "Responde con la información de tu negocio, entiende texto y notas de voz, reserva citas en tu calendario y te pasa la conversación cuando hace falta una persona. Para que ningún cliente se quede sin respuesta.",
    includes: [
      {
        title: "Responde con tu información",
        description: "Horarios, precios, servicios y preguntas frecuentes: contesta con lo que tú le das, y no se inventa lo que no sabe.",
      },
      {
        title: "Entiende texto y notas de voz",
        description: "Tus clientes escriben como siempre, incluso con audios, y el agente entiende qué piden.",
      },
      {
        title: "Reserva citas",
        description: "Busca hueco en tu calendario, propone horas y deja la cita reservada sin que tengas que intervenir.",
      },
      {
        title: "Pasa los datos a tu CRM",
        description: "Nombre, teléfono y lo que necesita quedan guardados para que hagas el seguimiento.",
      },
      {
        title: "Te pasa la conversación",
        description: "Cuando la consulta es delicada o no sabe la respuesta, te avisa para que sigas tú.",
      },
      {
        title: "También en tu web",
        description: "El mismo asistente puede atender en tu web, para resolver dudas a quien está mirando tus servicios.",
      },
    ],
    forWho: [
      "Negocios que reciben muchos mensajes con las mismas preguntas",
      "Peluquerías, clínicas o inmobiliarias que gestionan citas o visitas",
      "Empresas que pierden clientes por contestar tarde, de noche o en fin de semana",
    ],
    price: { kind: "plan", planId: "completo" },
    caseSlugs: ["raquel-estilistas", "somtravelers"],
    automationSlugs: ["agente-whatsapp-peluqueria", "citas-fisioterapia-completo"],
    faqs: [
      {
        q: "¿Se nota que es una inteligencia artificial?",
        a: "Escribe de forma natural, pero recomendamos que se presente como el asistente de tu negocio. Es más honesto con tus clientes y evita malentendidos.",
      },
      {
        q: "¿Puede equivocarse?",
        a: "Puede, como cualquier sistema. Por eso le limitamos a la información que tú le das y le enseñamos a pasarte la conversación cuando no está seguro.",
      },
      {
        q: "¿Sigo pudiendo contestar yo?",
        a: "Sí. Ves las conversaciones y puedes entrar en cualquier momento. El agente se encarga de lo repetitivo y tú de lo importante.",
      },
      {
        q: "¿Cuánto cuesta?",
        a: "Va incluido en el Pack completo con IA, desde 4.490 € más 129 €/mes de mantenimiento el primer año, sin IVA, junto con la web y el CRM. Si ya tienes web y CRM, te damos precio solo del agente.",
      },
      {
        q: "¿Funciona con mi número de WhatsApp?",
        a: "Se conecta a un número de WhatsApp de empresa. Te ayudamos a prepararlo y te explicamos las opciones antes de empezar.",
      },
    ],
    keywords: ["agente IA WhatsApp", "chatbot WhatsApp para empresas", "asistente IA reservas", "bot WhatsApp citas", "atención al cliente con IA"],
    tone: "coral",
  },
];

export function getServicePage(slug: string) {
  return servicePages.find((service) => service.slug === slug);
}
