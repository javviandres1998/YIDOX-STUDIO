/**
 * ============================================================================
 * Automatizaciones n8n — casos reales
 * ============================================================================
 * Cada entrada corresponde a un flujo de n8n real construido por Yidox Studio,
 * con su captura de pantalla correspondiente en `public/images/automations/`.
 * ============================================================================
 */
export type Automation = {
  slug: string;
  title: string;
  description: string;
  benefits: string[];
  imagePath: string;
  imageAlt: string;
};

export const automations: Automation[] = [
  {
    slug: "agente-whatsapp-peluqueria",
    title: "Agente de IA por WhatsApp para reservar citas (peluquería)",
    description:
      "Un agente con IA atiende WhatsApp las 24 horas: entiende mensajes de texto y también notas de voz (las transcribe automáticamente), recuerda el historial de cada cliente, detecta cuándo quiere reservar y crea la cita directamente en Google Calendar, confirmando por WhatsApp sin que nadie del salón tenga que escribir.",
    benefits: [
      "Reservas gestionadas solas, incluso fuera de horario comercial",
      "Entiende audios y texto: el cliente escribe como le resulte más cómodo",
      "Memoria por cliente: la IA recuerda conversaciones anteriores",
    ],
    imagePath: "/images/automations/agente-whatsapp-peluqueria.png",
    imageAlt:
      "Flujo de n8n de un agente de IA por WhatsApp que transcribe audios, gestiona la conversación con Claude y reserva citas en Google Calendar",
  },
  {
    slug: "leads-formulario-crm",
    title: "Gestión automática de leads: de formulario a CRM",
    description:
      "Cuando alguien rellena el formulario de tu web, el lead entra automáticamente en tu CRM, se avisa por email al manager y al comercial asignado, y el cliente recibe una respuesta automática en segundos, sin que nadie tenga que copiarlo a mano.",
    benefits: [
      "Cero leads perdidos por olvido o retraso al copiarlos a mano",
      "Aviso simultáneo al manager, al comercial y respuesta al cliente",
      "El equipo comercial se centra en vender, no en tareas administrativas",
    ],
    imagePath: "/images/automations/leads-formulario-crm.png",
    imageAlt: "Flujo de n8n que conecta un formulario web con el CRM, avisa al equipo por email y responde automáticamente al lead",
  },
  {
    slug: "seguimiento-leads-inactivos",
    title: "Detección y aviso automático de leads sin seguimiento",
    description:
      "Cada mañana, el sistema revisa todos los leads abiertos y detecta cuáles llevan demasiado tiempo sin recibir seguimiento. Al comercial se le recuerda el caso y, si la inactividad se alarga, el aviso escala automáticamente al manager para que no se pierda ninguna oportunidad.",
    benefits: [
      "Ningún lead se queda olvidado en el CRM",
      "Escalado automático al manager si el comercial no actúa a tiempo",
      "Revisión diaria sin que nadie tenga que repasar el CRM a mano",
    ],
    imagePath: "/images/automations/seguimiento-leads-inactivos.png",
    imageAlt: "Flujo de n8n que revisa leads inactivos cada mañana y escala el aviso al manager si no hay seguimiento",
  },
  {
    slug: "recordatorio-visitas-diarias",
    title: "Recordatorio automático de visitas y citas del día",
    description:
      "Todas las mañanas, la automatización comprueba las visitas o citas agendadas para ese día y envía un recordatorio al cliente y al agente responsable, dejando además constancia en el CRM. Menos ausencias y ningún imprevisto de última hora.",
    benefits: [
      "Menos ausencias por olvido del cliente",
      "El agente empieza el día sabiendo exactamente a quién visita",
      "Registro automático en el CRM sin trabajo manual",
    ],
    imagePath: "/images/automations/recordatorio-visitas-diarias.png",
    imageAlt: "Flujo de n8n que revisa las visitas del día cada mañana y envía recordatorios al cliente y al agente",
  },
  {
    slug: "citas-fisioterapia-completo",
    title: "Ciclo completo de citas para una clínica de fisioterapia",
    description:
      "Desde que llega la cita nueva desde la agenda online: confirmación por email en menos de 5 segundos, recordatorio automático 24 horas antes, aviso al fisioterapeuta y registro de todo en el CRM (Supabase) para que el panel de control esté siempre actualizado, sin ningún paso manual.",
    benefits: [
      "Confirmación instantánea al paciente en cuanto reserva",
      "Recordatorio 24h antes: menos ausencias sin llamadas manuales",
      "El fisioterapeuta y el CRM se actualizan solos con cada cita",
    ],
    imagePath: "/images/automations/citas-fisioterapia-completo.png",
    imageAlt: "Flujo de n8n de una clínica de fisioterapia: confirmación, recordatorio 24h, aviso al fisioterapeuta y registro en CRM",
  },
  {
    slug: "seguimiento-post-alta",
    title: "Seguimiento automático de pacientes tras el alta",
    description:
      "Cada mañana el sistema busca pacientes dados de alta hace 30 días exactos y les escribe automáticamente un email de seguimiento, a la vez que actualiza su estado en el CRM. Una forma de cuidar al paciente y detectar oportunidades de reactivación sin que nadie tenga que acordarse.",
    benefits: [
      "Cuidado post-alta sin depender de que alguien se acuerde",
      "Detecta oportunidades de reactivación de pacientes",
      "Email y actualización del CRM en el mismo proceso",
    ],
    imagePath: "/images/automations/seguimiento-post-alta.png",
    imageAlt: "Flujo de n8n que revisa pacientes dados de alta hace 30 días y envía un email de seguimiento automático",
  },
  {
    slug: "control-bonos-fisioterapia",
    title: "Control automático de bonos de sesiones a punto de agotarse",
    description:
      "Cada mañana, la automatización revisa todos los bonos de sesiones activos y detecta los que están a punto de agotarse. El paciente recibe un email con botón directo de renovación y el fisioterapeuta un aviso interno con su teléfono para hacer seguimiento personal, sin que se escape ninguna renovación por olvido.",
    benefits: [
      "Ninguna oportunidad de renovación se pierde por olvido",
      "Aviso doble: al paciente (renovación) y al fisio (seguimiento personal)",
      "Impacto directo en ingresos recurrentes de la clínica",
    ],
    imagePath: "/images/automations/control-bonos-fisioterapia.png",
    imageAlt: "Flujo de n8n que detecta bonos de sesiones a punto de agotarse y avisa al paciente y al fisioterapeuta",
  },
  {
    slug: "contenido-ia-redes-sociales",
    title: "Generación automática de contenido para LinkedIn con IA",
    description:
      "Tres veces por semana, el sistema recopila las últimas noticias de IA de varias fuentes (The Rundown AI, TechCrunch, VentureBeat, Ben's Bites), selecciona los artículos más relevantes y usa IA para redactar publicaciones listas para LinkedIn, que se publican automáticamente sin que nadie tenga que escribir ni buscar noticias a mano.",
    benefits: [
      "Presencia constante en redes sin dedicarle tiempo cada semana",
      "Contenido siempre actualizado con las últimas noticias del sector",
      "De la noticia a la publicación en LinkedIn, sin intervención manual",
    ],
    imagePath: "/images/automations/contenido-ia-redes-sociales.png",
    imageAlt: "Flujo de n8n que recopila noticias de IA por RSS, genera publicaciones con IA y las publica en LinkedIn",
  },
];
