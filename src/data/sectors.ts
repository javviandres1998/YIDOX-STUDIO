/**
 * ============================================================================
 * Páginas por sector (SEO local: Barcelona y alrededores)
 * ============================================================================
 * Cada sector genera /sectores/<slug>. Solo se citan casos y automatizaciones
 * reales (`cases.ts`, `automations.ts`); donde no hay caso todavía, se explica
 * cómo lo haríamos, sin presentarlo como un cliente. Sin cifras inventadas.
 * ============================================================================
 */
export type Sector = {
  slug: string;
  /** Nombre corto para enlaces y tarjetas. */
  name: string;
  seoTitle: string;
  description: string;
  h1: string;
  intro: string;
  pains: { title: string; description: string }[];
  solutions: { title: string; description: string }[];
  /** Automatizaciones reales de `automations.ts` que se enseñan con captura. */
  automationSlugs: string[];
  /** Caso de cliente real de `cases.ts`, si lo hay. */
  caseSlug?: string;
  /** Si no hay caso real: flujo de ejemplo de cómo lo haríamos. */
  exampleFlow?: { title: string; steps: string[] };
  /** Pack de `pricing.ts` que recomendamos al sector. */
  recommendedPlan: "web" | "web-crm" | "completo";
  faqs: { q: string; a: string }[];
  keywords: string[];
  tone: "coral" | "teal" | "indigo" | "sand";
};

export const sectors: Sector[] = [
  {
    slug: "peluquerias",
    name: "Peluquerías y estética",
    seoTitle: "Web, reservas online y gestión con IA para peluquerías en Barcelona",
    description:
      "Web con reserva online 24 h, agenda del equipo, caja, bonos y un asistente con IA por WhatsApp para peluquerías y centros de estética de Barcelona y alrededores.",
    h1: "Tu peluquería reservando citas sola, también cuando está cerrada",
    intro:
      "Web propia con reserva online, agenda de todo el equipo y un asistente con IA que contesta por WhatsApp. Para salones de Barcelona, Martorell y el Baix Llobregat.",
    pains: [
      {
        title: "El teléfono suena con las manos llenas de tinte",
        description: "Cada llamada para pedir cita interrumpe a una clienta que ya está en el sillón.",
      },
      {
        title: "Mensajes que llegan de noche",
        description: "Quien escribe a las 23:00 y no recibe respuesta reserva en el salón que sí le contesta.",
      },
      {
        title: "Agenda, caja y bonos por separado",
        description: "Papel, una app para citas, otra para cobrar y los bonos apuntados a mano.",
      },
    ],
    solutions: [
      {
        title: "Reserva online 24 h",
        description: "La clienta elige servicio, estilista y hora desde el móvil, sin crear cuenta. La cita entra directa en la agenda.",
      },
      {
        title: "Asistente de IA por WhatsApp",
        description: "Entiende texto y notas de voz, busca hueco y deja la cita reservada en el calendario.",
      },
      {
        title: "Agenda de todo el equipo",
        description: "Cada estilista con su agenda y los tiempos de pose, para atender otra cita mientras actúa el color.",
      },
      {
        title: "Caja, bonos y stock",
        description: "Cobro con lector de códigos, bonos de sesiones y productos que avisan cuando quedan pocos.",
      },
    ],
    automationSlugs: ["agente-whatsapp-peluqueria"],
    caseSlug: "raquel-estilistas",
    recommendedPlan: "web-crm",
    faqs: [
      {
        q: "¿Mis clientas tienen que descargarse una app para reservar?",
        a: "No. Reservan desde tu web, en el navegador del móvil, sin crear cuenta. Y si prefieren WhatsApp, el asistente con IA les busca hueco por ahí.",
      },
      {
        q: "¿Puedo seguir apuntando citas a mano?",
        a: "Sí. Las citas que llegan por teléfono o en persona se añaden en la misma agenda, y todo queda en un solo sitio.",
      },
      {
        q: "¿Qué pasa con las clientas y los bonos que ya tengo?",
        a: "Importamos los datos que se puedan exportar de tu programa actual y revisamos contigo los que estén incompletos.",
      },
      {
        q: "¿Cuánto cuesta?",
        a: "La web con reservas y gestión del salón está en el pack Web + CRM a medida, desde 1.990 € más 69 €/mes de mantenimiento el primer año. Te damos el precio cerrado después de una llamada.",
      },
    ],
    keywords: ["web para peluquerías", "reservas online peluquería", "software peluquería Barcelona", "agenda peluquería", "WhatsApp citas peluquería"],
    tone: "coral",
  },
  {
    slug: "clinicas-fisioterapia",
    name: "Clínicas y fisioterapia",
    seoTitle: "Automatización de citas y seguimiento de pacientes para clínicas de fisioterapia en Barcelona",
    description:
      "Confirmaciones y recordatorios automáticos, control de bonos y seguimiento tras el alta para clínicas de fisioterapia y salud de Barcelona y alrededores.",
    h1: "Menos ausencias y pacientes que vuelven, sin pasarte el día al teléfono",
    intro:
      "Automatizamos el ciclo completo de citas de tu clínica: confirmación, recordatorio, aviso al fisioterapeuta, bonos y seguimiento tras el alta. Para clínicas de Barcelona y alrededores.",
    pains: [
      {
        title: "Pacientes que no se presentan",
        description: "Cada ausencia es una hora de consulta perdida que nadie avisó a tiempo.",
      },
      {
        title: "Bonos que se agotan sin que nadie lo vea",
        description: "El paciente termina sus sesiones y se va sin que se le ofrezca renovar.",
      },
      {
        title: "Altas sin seguimiento",
        description: "Tras el alta no se vuelve a contactar con el paciente, y no vuelve cuando recae.",
      },
    ],
    solutions: [
      {
        title: "Confirmación al instante",
        description: "En cuanto el paciente reserva en tu agenda online, recibe la confirmación por email.",
      },
      {
        title: "Recordatorio 24 horas antes",
        description: "Sale solo, sin llamadas. Y el fisioterapeuta recibe el aviso de su cita.",
      },
      {
        title: "Control de bonos",
        description: "Cuando a un paciente le quedan pocas sesiones, se le avisa para renovar.",
      },
      {
        title: "Seguimiento tras el alta",
        description: "Mensajes programados para saber cómo está y ofrecerle volver si lo necesita.",
      },
    ],
    automationSlugs: ["citas-fisioterapia-completo", "control-bonos-fisioterapia", "seguimiento-post-alta"],
    recommendedPlan: "web-crm",
    faqs: [
      {
        q: "¿Tengo que cambiar de programa de gestión?",
        a: "No necesariamente. Conectamos las automatizaciones con la agenda que ya usas siempre que lo permita; si no, te montamos un CRM a medida.",
      },
      {
        q: "¿Y la protección de datos de los pacientes?",
        a: "Firmamos un acuerdo de encargo del tratamiento y solo se usan los datos necesarios para cada aviso.",
      },
      {
        q: "¿Los recordatorios pueden ir por WhatsApp?",
        a: "Sí. Pueden ir por email, por WhatsApp o por los dos, con un cupo de mensajes mensual que se fija en la propuesta.",
      },
      {
        q: "¿Cuánto cuesta?",
        a: "Depende de lo que ya tengas. Una automatización suelta parte de 600 €, y la web con CRM a medida está en el pack Web + CRM, desde 1.990 €. Te damos el precio cerrado después de una llamada.",
      },
    ],
    keywords: ["automatización clínica fisioterapia", "recordatorio citas fisioterapia", "software fisioterapia Barcelona", "CRM clínica"],
    tone: "teal",
  },
  {
    slug: "inmobiliarias",
    name: "Inmobiliarias",
    seoTitle: "CRM y automatización de leads para inmobiliarias en Barcelona",
    description:
      "Leads del portal y la web directos al CRM, avisos de leads sin seguimiento y recordatorio de visitas para inmobiliarias de Barcelona y alrededores.",
    h1: "Ningún lead se queda sin respuesta en tu inmobiliaria",
    intro:
      "Cada contacto entra solo en tu CRM, el comercial recibe el aviso y el cliente una respuesta en segundos. Para inmobiliarias de Barcelona, Martorell y el Baix Llobregat.",
    pains: [
      {
        title: "Leads que se enfrían",
        description: "Llega una consulta por la web y, cuando alguien contesta, el cliente ya ha llamado a otra agencia.",
      },
      {
        title: "Seguimientos que se olvidan",
        description: "Los contactos se quedan días en el CRM sin que nadie los vuelva a llamar.",
      },
      {
        title: "Visitas que fallan",
        description: "El cliente no se acuerda de la visita o el agente llega sin saber a quién ve.",
      },
    ],
    solutions: [
      {
        title: "Del formulario al CRM",
        description: "Cada lead entra en el CRM con sus datos, se avisa al comercial asignado y el cliente recibe respuesta al momento.",
      },
      {
        title: "Aviso de leads sin seguimiento",
        description: "Cada mañana se revisan los leads abiertos; si uno lleva demasiado sin contacto, se avisa y, si sigue igual, escala al manager.",
      },
      {
        title: "Recordatorio de visitas",
        description: "El cliente y el agente reciben el recordatorio de las visitas del día, y queda registrado en el CRM.",
      },
      {
        title: "Asistente con IA",
        description: "Responde las preguntas habituales sobre un inmueble y propone horas de visita, a cualquier hora.",
      },
    ],
    automationSlugs: ["leads-formulario-crm", "seguimiento-leads-inactivos", "recordatorio-visitas-diarias"],
    recommendedPlan: "completo",
    faqs: [
      {
        q: "¿Funciona con los leads de los portales inmobiliarios?",
        a: "Sí, siempre que el portal permita recibirlos por email o por integración: los leemos y los pasamos al CRM igual que los de tu web.",
      },
      {
        q: "¿Puedo seguir usando mi CRM actual?",
        a: "Si tiene forma de conectarse (API o integración), automatizamos sobre él. Si no, te montamos un CRM a medida de tu agencia.",
      },
      {
        q: "¿Quién decide a qué comercial va cada lead?",
        a: "Tú. Definimos contigo las reglas (zona, tipo de inmueble, turnos) y la automatización las aplica siempre igual.",
      },
      {
        q: "¿Cuánto cuesta?",
        a: "Una automatización suelta parte de 600 €. El sistema completo, con web, CRM, automatizaciones y asistente con IA, está en el Pack completo, desde 4.490 €. Te damos el precio cerrado después de una llamada.",
      },
    ],
    keywords: ["CRM inmobiliaria", "automatización inmobiliaria", "gestión de leads inmobiliaria Barcelona", "software inmobiliaria"],
    tone: "indigo",
  },
  {
    slug: "distribuidores-industria",
    name: "Distribuidores e industria",
    seoTitle: "Automatización de pedidos y presupuestos con IA para distribuidores e industria en Barcelona",
    description:
      "Pedidos que llegan por correo pasados solos al ERP, seguimiento automático de presupuestos y avisos al equipo comercial para distribuidores e industria de Barcelona.",
    h1: "Tus pedidos llegan por correo. Que nadie tenga que volver a teclearlos.",
    intro:
      "La IA lee los pedidos y las solicitudes de presupuesto que llegan por email, los pasa a tu ERP o CRM y avisa al equipo. Para distribuidores, proveedores industriales y empresas de logística de Barcelona y alrededores.",
    pains: [
      {
        title: "Pedidos tecleados a mano",
        description: "Alguien de administración copia cada pedido del correo al ERP, línea a línea.",
      },
      {
        title: "Errores que cuestan dinero",
        description: "Una referencia o una cantidad mal copiada es un envío equivocado y un cliente molesto.",
      },
      {
        title: "Presupuestos sin seguimiento",
        description: "Se envía el presupuesto y nadie vuelve a llamar hasta que el cliente ya ha comprado a otro.",
      },
    ],
    solutions: [
      {
        title: "Pedidos del correo al ERP",
        description: "La IA lee el email o el PDF adjunto, extrae cliente, referencias y cantidades, y da de alta el pedido.",
      },
      {
        title: "Revisión solo cuando hace falta",
        description: "Si algo no cuadra (una referencia que no existe, un precio distinto), el pedido se marca para que lo revise una persona.",
      },
      {
        title: "Seguimiento de presupuestos",
        description: "A los días que tú decidas, el comercial recibe el aviso de llamar, o sale un recordatorio al cliente.",
      },
      {
        title: "Panel para dirección",
        description: "Pedidos, presupuestos abiertos y tiempos de respuesta en un solo panel, actualizado solo.",
      },
    ],
    automationSlugs: ["leads-formulario-crm", "seguimiento-leads-inactivos"],
    exampleFlow: {
      title: "Cómo lo montaríamos en tu empresa",
      steps: [
        "Llega un pedido por email, en el cuerpo o en un PDF adjunto",
        "La IA extrae cliente, referencias, cantidades y fecha de entrega",
        "Se comprueba contra tu catálogo y tus precios",
        "El pedido se da de alta en el ERP (o queda marcado para revisar)",
        "El cliente recibe la confirmación y el equipo el aviso",
      ],
    },
    recommendedPlan: "completo",
    faqs: [
      {
        q: "¿Con qué ERP funciona?",
        a: "Con la mayoría de los que tienen API o permiten importar pedidos (por ejemplo, desde un archivo). En la primera llamada revisamos el tuyo.",
      },
      {
        q: "¿Y si la IA se equivoca?",
        a: "Por eso hay una comprobación contra tu catálogo: lo que no cuadra no entra solo, se queda pendiente de revisar por una persona.",
      },
      {
        q: "¿Mis datos salen de la empresa?",
        a: "Solo los necesarios para procesar cada pedido, con proveedores que cumplen el RGPD y con un acuerdo de encargo del tratamiento firmado.",
      },
      {
        q: "¿Cuánto cuesta?",
        a: "Depende del volumen y de tu ERP. Las automatizaciones parten de 600 €, y los proyectos con varias automatizaciones e IA están en el Pack completo, desde 4.490 €. Te damos el precio cerrado después de una llamada.",
      },
    ],
    keywords: ["automatización pedidos ERP", "IA para distribuidores", "automatización industria Barcelona", "seguimiento presupuestos automático"],
    tone: "sand",
  },
];

export function getSector(slug: string) {
  return sectors.find((sector) => sector.slug === slug);
}
