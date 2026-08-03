/**
 * ============================================================================
 * EJEMPLOS EDITABLES — Automatizaciones n8n
 * ============================================================================
 * Todo este array es contenido de ejemplo, pensado para ilustrar el tipo de
 * automatizaciones que Yidox Studio construye. Sustituye título, descripción,
 * beneficios e imagen por casos reales de clientes en cuanto los tengas.
 *
 * `imagePath` apunta a una captura del flujo de n8n que todavía no existe.
 * Mientras no subas el archivo a `public/images/automations/`, la galería
 * muestra automáticamente una tarjeta de "captura pendiente" con el texto de
 * `imageHint` como guía de qué debería mostrar esa captura.
 * ============================================================================
 */
export type Automation = {
  slug: string;
  title: string;
  description: string;
  benefits: string[];
  imagePath: string;
  imageAlt: string;
  imageHint: string;
};

export const automations: Automation[] = [
  {
    slug: "leads-formulario-crm",
    title: "Gestión automática de leads: de formulario a CRM",
    description:
      "Cuando alguien rellena el formulario de tu web, el lead entra automáticamente en tu CRM, se asigna a un comercial y recibe un primer email de bienvenida en segundos, sin que nadie tenga que copiarlo a mano.",
    benefits: [
      "Cero leads perdidos por olvido o retraso al copiarlos a mano",
      "Respuesta al cliente en segundos, no en horas",
      "El equipo comercial se centra en vender, no en tareas administrativas",
    ],
    imagePath: "/images/automations/leads-formulario-crm.png",
    imageAlt: "Flujo de n8n que conecta un formulario web con el CRM y el email de bienvenida",
    imageHint:
      "Captura del flujo de n8n mostrando: Webhook (formulario web) → nodo del CRM (crear contacto) → nodo de email de bienvenida → notificación a Slack del equipo comercial.",
  },
  {
    slug: "respuesta-emails-ia",
    title: "Respuesta automática de emails con IA",
    description:
      "La IA lee los emails que llegan al buzón de soporte o atención al cliente, entiende de qué tratan y responde al momento las consultas más habituales, dejando solo los casos complejos para una persona.",
    benefits: [
      "El tiempo de primera respuesta pasa de horas a segundos",
      "Tu equipo solo atiende los casos que realmente lo necesitan",
      "Atención disponible también fuera del horario comercial",
    ],
    imagePath: "/images/automations/respuesta-emails-ia.png",
    imageAlt: "Flujo de n8n que clasifica y responde emails de soporte con IA",
    imageHint:
      "Captura mostrando: trigger de email (IMAP/Gmail) → nodo de IA (clasificación y generación de respuesta) → nodo condicional (IF) → envío de respuesta o escalado a una persona.",
  },
  {
    slug: "reportes-semanales",
    title: "Generación automática de informes semanales",
    description:
      "Cada semana, la automatización recopila los datos de ventas, marketing o soporte de tus herramientas, los resume y te envía un informe claro por email o Slack, listo para tomar decisiones sin abrir una sola hoja de cálculo.",
    benefits: [
      "Ahorra horas de trabajo manual cada semana",
      "Decisiones basadas en datos siempre actualizados",
      "Mismo formato y misma hora cada semana, sin fallos ni olvidos",
    ],
    imagePath: "/images/automations/reportes-semanales.png",
    imageAlt: "Flujo de n8n que genera y envía un informe semanal automático",
    imageHint:
      "Captura mostrando: trigger programado (Schedule) → nodos que consultan distintas fuentes de datos → nodo de agregación → envío del informe por email o Slack.",
  },
  {
    slug: "sincronizacion-inventario",
    title: "Sincronización de inventario entre tiendas",
    description:
      "Si vendes en varias tiendas online o físicas, esta automatización mantiene el stock sincronizado entre todas ellas en tiempo real, para que nunca vendas algo que ya no tienes.",
    benefits: [
      "Elimina las ventas de productos sin stock disponible",
      "Ahorra horas de actualización manual de catálogos",
      "Permite escalar a nuevos canales de venta sin más trabajo manual",
    ],
    imagePath: "/images/automations/sincronizacion-inventario.png",
    imageAlt: "Flujo de n8n que sincroniza el stock entre varias tiendas",
    imageHint:
      "Captura mostrando: trigger de cambio de stock en una tienda → nodo de transformación de datos → nodos de actualización en el resto de plataformas de venta.",
  },
  {
    slug: "cualificacion-leads-ia",
    title: "Cualificación automática de leads con IA",
    description:
      "La IA analiza cada nuevo contacto —su empresa, su mensaje, su comportamiento— y le asigna una puntuación de calidad, para que el equipo comercial hable primero con quien de verdad tiene intención de comprar.",
    benefits: [
      "Prioriza a los leads con más probabilidad de compra",
      "Reduce el tiempo perdido en contactos poco cualificados",
      "Mejora la tasa de conversión del equipo comercial",
    ],
    imagePath: "/images/automations/cualificacion-leads-ia.png",
    imageAlt: "Flujo de n8n que puntúa leads automáticamente con IA",
    imageHint:
      "Captura mostrando: nodo de entrada de lead → nodo de IA que analiza y puntúa → nodo condicional que enruta el lead según su puntuación.",
  },
  {
    slug: "chatbot-soporte",
    title: "Chatbot de soporte conectado a tu base de conocimiento",
    description:
      "Un chatbot con IA responde a tus clientes usando la información real de tu empresa —manuales, preguntas frecuentes, políticas— disponible en tu web o WhatsApp las 24 horas del día.",
    benefits: [
      "Atención al cliente disponible los 7 días de la semana",
      "Reduce el volumen de tickets repetitivos",
      "Respuestas basadas en tu información real, no genéricas",
    ],
    imagePath: "/images/automations/chatbot-soporte.png",
    imageAlt: "Flujo de n8n de un chatbot de soporte con acceso a base de conocimiento",
    imageHint:
      "Captura mostrando: nodo de entrada del mensaje (chat/WhatsApp) → nodo de IA con acceso a base de conocimiento (RAG) → nodo de respuesta al canal de origen.",
  },
  {
    slug: "recordatorios-citas",
    title: "Recordatorios automáticos de citas y reservas",
    description:
      "El sistema envía recordatorios automáticos por email o WhatsApp antes de cada cita o reserva, y permite confirmar o cancelar con un clic, reduciendo las ausencias sin necesidad de llamadas.",
    benefits: [
      "Menos ausencias y cancelaciones de última hora",
      "Cero llamadas manuales de recordatorio",
      "Mejor experiencia para el cliente",
    ],
    imagePath: "/images/automations/recordatorios-citas.png",
    imageAlt: "Flujo de n8n que envía recordatorios automáticos de citas",
    imageHint:
      "Captura mostrando: trigger programado antes de la cita → nodo que consulta el calendario o las reservas → nodo de envío de email/WhatsApp con opción de confirmar o cancelar.",
  },
];
