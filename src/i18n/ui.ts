/**
 * Textos de la web pública en español (el idioma base). Las traducciones al catalán y al
 * inglés están en `translations/ca.json` y `translations/en.json`, y cualquier texto se
 * puede cambiar desde el CRM («Textos de la web»), en los tres idiomas.
 *
 * Marcas en los textos: {nombre} se sustituye por un valor (fmt) y en los textos largos
 * se usa Markdown (**negrita**, [enlace](/ruta)).
 */
export const ui = {
  meta: {
    homeTitle: "Yidox Studio | Agencia de Inteligencia Artificial para Empresas",
    homeDescription:
      "Agencia de IA en Martorell (Barcelona): webs con SEO, CRM a medida y automatizaciones con n8n para pymes. Recupera horas de trabajo cada semana.",
    homeKeywords: [
      "Yidox Studio",
      "inteligencia artificial",
      "agencia de inteligencia artificial",
      "automatización IA para empresas",
      "IA para pequeñas empresas",
      "automatizaciones n8n",
    ],
  },

  common: {
    talkToUs: "Habla con nosotros",
    requestAutomation: "Solicita una automatización",
    bookCall: "Reservar una llamada",
    home: "Inicio",
    breadcrumb: "Ruta de navegación",
    from: "desde",
    fromCap: "Desde",
    noVat: "sin IVA",
    maintenance: "de mantenimiento el primer año",
    faqTitle: "Preguntas frecuentes",
    seeCase: "Ver el caso",
    seeFullCase: "Ver el caso completo",
    realCase: "Caso real",
    whatsappCta: "Escríbenos por WhatsApp",
    whatsappMessage: "Hola Javier, he estado viendo vuestra web y creo que me podéis ayudar con mi negocio. Te cuento un poco: ",
    name: "Nombre",
    email: "Email",
    company: "Empresa",
    phone: "Teléfono",
    optional: "(opcional)",
    sending: "Enviando…",
    honeypot: "Deja este campo vacío",
    privacyPolicy: "Política de privacidad",
    errorName: "Escribe tu nombre.",
    errorEmail: "Introduce un email válido.",
    quizLink: "¿No lo tienes claro? Haz el test en 1 minuto",
    backToSite: "Volver a la web",
    close: "Cerrar",
    servicesCrumb: "Servicios",
    sectorsCrumb: "Sectores",
    clientsCrumb: "Clientes",
  },

  nav: {
    whatWeDo: "Qué hacemos",
    howItWorks: "Cómo funciona",
    clients: "Clientes",
    pricing: "Precios",
    process: "Cómo trabajamos",
    blog: "Blog",
    contact: "Contacto",
    contactButton: "Contacta",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    homeLabel: "Yidox Studio, inicio",
    language: "Idioma",
  },

  footer: {
    navLabel: "Más páginas",
    services: "Servicios",
    sectors: "Por sector",
    cases: "Casos de clientes",
    studio: "Yidox Studio",
    automations: "Automatizaciones reales",
    blog: "Blog",
    pricing: "Precios",
    quiz: "¿Qué necesito? (test)",
    guide: "Guía gratuita",
    towns: "Zonas",
    calculator: "Calculadora de horas",
    contact: "Contacto",
    rights: "Todos los derechos reservados.",
    legalNotice: "Aviso legal",
    privacy: "Política de privacidad",
    cookies: "Política de cookies",
    linkedinLabel: "Yidox Studio en LinkedIn",
    instagramLabel: "Yidox Studio en Instagram",
  },

  extras: {
    whatsappLabel: "Escríbenos por WhatsApp",
    closeOffer: "Cerrar oferta",
    offerCta: "Ver",
    removeEffect: "Quitar efecto",
    /** Lo escriben los fuegos artificiales de Nochevieja en el cielo. */
    newYear: "¡Feliz {year}!",
    blackFriday: "Black Friday: hasta −{percent}% en nuestros packs",
    blackFridayCta: "Ver precios",
  },

  booking: {
    title: "Reserva una llamada gratis de 30 minutos",
    description:
      "Elige día y hora y te llamo yo. Me cuentas qué te quita tiempo y te digo cómo lo resolvería y cuánto costaría. Sin compromiso.",
    eyebrow: "Llamada gratis · 30 minutos",
    h1: "Reserva una llamada",
    lead: "Elige día y hora y te llamo yo al teléfono que me dejes. Me cuentas qué te quita tiempo y te digo cómo lo resolvería y cuánto costaría.",
    chooseDay: "Elige un día",
    chooseTime: "Elige la hora",
    timezone: "Horas de España (Madrid).",
    yourTime: "En tu hora: {time}",
    loading: "Buscando huecos libres…",
    noSlots: "Ahora mismo no hay huecos libres. Escríbeme por WhatsApp y lo cuadramos.",
    loadError: "No se han podido cargar los huecos. Inténtalo de nuevo en un momento.",
    selected: "{day}, a las {time}",
    change: "Cambiar",
    phoneHint: "Te llamo a este número",
    topic: "¿De qué quieres hablar?",
    topicPlaceholder: "Por ejemplo: quiero que las citas se reserven solas por WhatsApp",
    submit: "Confirmar la llamada",
    privacy: "Uso tus datos solo para hacerte la llamada y contestarte. Más información en la",
    successTitle: "¡Llamada reservada!",
    successBody: "Te llamo el {when} (hora de España). Te he enviado la confirmación a {email} con la cita para tu calendario.",
    taken: "Ese hueco se acaba de ocupar. Elige otro, por favor.",
    errorPhone: "Escribe un teléfono válido.",
    errorGeneric: "No se ha podido reservar. Inténtalo otra vez o escríbeme por WhatsApp.",
    emailSubject: "Llamada con Yidox Studio: {when}",
    emailHello: "Hola, {name}:",
    emailBody: "Te confirmo la llamada del {when} (hora de España). Te llamaré al {phone}.",
    emailTopic: "Me has contado:",
    emailCalendar: "Te adjunto la cita para que la añadas a tu calendario.",
    emailChange: "Si necesitas cambiar la hora, contesta a este correo o escríbeme por WhatsApp al {whatsapp}.",
    emailBye: "Un saludo,\nJavier Andrés\nYidox Studio",
    icsSummary: "Llamada con Javier (Yidox Studio)",
    icsDescription: "Javier te llamará al {phone}.",
  },

  chat: {
    open: "Habla con nosotros",
    title: "¿En qué te ayudo?",
    lead: "Pregunta lo que quieras, escríbeme por WhatsApp o reserva una llamada.",
    assistant: "Pregunta al asistente",
    assistantHint: "Te responde al momento, a cualquier hora",
    whatsapp: "Escríbeme por WhatsApp",
    whatsappHint: "Te contesto yo en persona",
    call: "Reserva una llamada",
    callHint: "30 minutos, gratis, eliges tú la hora",
    assistantName: "Asistente de Yidox",
    greeting: "¡Hola! Soy el asistente de Yidox Studio. Pregúntame por precios, plazos o qué podemos automatizar en tu negocio.",
    suggestion1: "¿Cuánto cuesta una web?",
    suggestion2: "¿Qué podéis automatizar?",
    suggestion3: "¿Cuánto tardáis en hacerlo?",
    placeholder: "Escribe tu pregunta…",
    send: "Enviar",
    typing: "Escribiendo…",
    error: "No he podido contestar ahora. Prueba otra vez o escríbeme por WhatsApp.",
    limit: "Por hoy ya hemos hablado mucho. Si quieres seguir, escríbeme por WhatsApp o reserva una llamada.",
    note: "Respuestas con IA. No guardo la conversación salvo que me dejes tus datos.",
    back: "Volver",
    bookCall: "Reservar una llamada",
    contactSaved: "Datos guardados. Javier te contestará pronto.",
  },

  hero: {
    eyebrow: "Agencia de IA · Martorell, Barcelona",
    title: "Webs, CRM y automatizaciones con IA que trabajan por ti",
    titleAccent: "mientras tú atiendes tu negocio.",
    lead: "Tus clientes reciben respuesta al momento, sus citas se reservan solas y el seguimiento se hace sin que estés pendiente. Nosotros lo diseñamos, lo montamos y lo cuidamos.",
    quizButton: "Haz el test de 1 minuto",
    trust: "Trato directo con el fundador · Webs listas en 1–2 semanas · Hecho en Martorell",
    seeInside: "Mira cómo funciona por dentro",
  },

  heroChat: {
    assistant: "Asistente de tu negocio",
    online: "En línea · son las 23:47",
    answered: "Respondido al momento",
    typing: "Escribiendo",
    tryIt: "Pruébalo tú, pulsa una pregunta:",
    scenarios: [
      {
        chip: "¿Tenéis hueco mañana?",
        question: "Hola, ¿tenéis hueco mañana por la tarde?",
        answer: "¡Hola! Sí: mañana hay libre a las 17:00 y a las 18:30. ¿Te reservo una de las dos?",
      },
      {
        chip: "¿Cuánto cuesta?",
        question: "¿Cuánto cuesta más o menos?",
        answer:
          "Depende de lo que necesites. Te paso ahora la lista de precios y, si quieres, mañana a primera hora te llama el equipo.",
      },
      {
        chip: "Quiero un presupuesto",
        question: "Necesito presupuesto para 200 unidades",
        answer: "¡Perfecto! Ya lo he pasado a ventas con prioridad alta. Te llega el presupuesto mañana antes de las 10:00.",
      },
    ],
  },

  services: {
    eyebrow: "Qué hacemos",
    title: "Web, software e IA, conectados en un solo sistema",
    pillars: [
      {
        title: "Automatización e IA",
        summary: "Las tareas repetitivas se hacen solas, sin errores y sin que nadie tenga que acordarse.",
        tags: ["Automatizaciones n8n", "Agentes de IA", "WhatsApp", "Consultoría IA"],
        links: ["Automatización con n8n", "Agentes de IA para WhatsApp"],
      },
      {
        title: "Páginas web y SEO",
        summary: "Una web rápida que te encuentran en Google y que convierte visitas en clientes.",
        tags: ["Diseño a medida", "SEO local", "Reservas y pedidos online"],
        links: ["Diseño web"],
      },
      {
        title: "Software a medida",
        summary: "Tu CRM y tus herramientas adaptados a cómo trabajas, no al revés.",
        tags: ["CRM", "Paneles y estadísticas", "Caja, facturas y fichajes"],
        links: ["CRM a medida"],
      },
    ],
  },

  flow: {
    eyebrow: "Cómo funciona",
    title: "Detectamos el trabajo que se repite y lo convertimos en un proceso que funciona solo",
    lead:
      "Conectamos tus herramientas —web, CRM, correo, WhatsApp— con **n8n**, y añadimos inteligencia artificial donde hay que leer, entender o decidir. Así se ve una automatización real, de principio a fin.",
    canvasLabel: "Flujo de n8n: formulario web, IA, CRM, email al cliente y aviso al comercial",
    payloadTitle: "Datos que viajan",
    workflow: "Workflow · Lead de la web → CRM",
    play: "Reproducir",
    pause: "Pausar",
    stepLabel: "Paso {n}: {node}",
    closing: "Todo esto pasa en segundos, sin que nadie de tu equipo toque nada. Cada flujo se diseña a medida de cómo trabajas tú.",
    seeAutomations: "Ver automatizaciones reales",
    steps: [
      {
        label: "Disparador",
        node: "Formulario web",
        title: "Un cliente rellena el formulario de tu web",
        description:
          "Es el disparador: en cuanto alguien pulsa «Enviar», n8n se pone en marcha. No hace falta que nadie esté mirando el correo.",
        payload: ["nombre: Laura Pérez", "empresa: Distribuciones Garraf", "mensaje: «Necesito presupuesto para 200 unidades…»"],
      },
      {
        label: "Inteligencia artificial",
        node: "IA clasifica",
        title: "La IA lee el mensaje y lo entiende",
        description:
          "Detecta qué pide el cliente, lo urgente que es y a qué comercial le toca. Lo que antes era leer y decidir, ahora tarda un instante.",
        payload: ["tipo: presupuesto", "prioridad: alta", "asignado a: Marc (ventas)"],
      },
      {
        label: "Base de datos",
        node: "CRM",
        title: "Se guarda en tu CRM, completo y ordenado",
        description:
          "Ficha nueva con todos los datos y la clasificación de la IA. Nadie copia nada a mano y ningún lead se queda en el olvido.",
        payload: ["lead #1284 creado", "estado: nuevo", "origen: web"],
      },
      {
        label: "Respuesta",
        node: "Email al cliente",
        title: "El cliente recibe respuesta al momento",
        description:
          "Un email personalizado le confirma que lo has recibido y cuándo le contactaréis. Sigue contigo en vez de pedir presupuesto a otro.",
        payload: ["para: laura@garraf.es", "asunto: «Hemos recibido tu solicitud»", "enviado ✓"],
      },
      {
        label: "Aviso al equipo",
        node: "Aviso al comercial",
        title: "Tu comercial recibe el aviso con el resumen",
        description:
          "Por WhatsApp o por email, con lo que pide el cliente y su prioridad. Solo tiene que llamar: el trabajo administrativo ya está hecho.",
        payload: ["para: Marc", "«Lead prioritario: Distribuciones Garraf»", "entregado ✓"],
      },
    ],
  },

  clients: {
    eyebrow: "Clientes",
    title: "Proyectos reales, funcionando cada día en negocios de verdad",
    lead:
      "Webs, software a medida e inteligencia artificial conectados entre sí. Entra en cada caso para ver qué problema había y qué hemos construido.",
    sectorsPrompt: "Mira qué hacemos en tu sector:",
  },

  testimonials: {
    eyebrow: "Opiniones",
    title: "Lo que dicen quienes ya trabajan con nosotros",
    stars: "{rating} de 5 estrellas",
  },

  pricing: {
    eyebrow: "Precios",
    title: "Precios claros desde el primer día",
    lead: "Elige el punto de partida. Vemos juntos qué necesitas y te damos el precio cerrado antes de empezar.",
    bookFree: "Reserva una llamada gratis",
    quizPrompt: "¿No tienes claro cuál es el tuyo?",
    quizLink: "Haz el test «¿Qué necesito?»",
    featured: "El más elegido",
    blackFridayBadge: "Black Friday −{percent}%",
    footnote:
      "Precios sin IVA. El mantenimiento incluye hosting, copias de seguridad, soporte y pequeños cambios, y es obligatorio durante el primer año; después, sigues si quieres. Los envíos de WhatsApp tienen un cupo mensual que se acuerda en la propuesta. Pago: 50 % al empezar y 50 % a la entrega.",
  },

  process: {
    eyebrow: "Cómo trabajamos",
    title: "Un proceso claro, de principio a fin",
  },

  team: {
    eyebrow: "Quién está detrás",
    title: "Un estudio pequeño: hablas siempre con quien construye tu proyecto",
    lead:
      "Creemos que la IA no debería ser un lujo de las grandes empresas. Nuestra misión es que cada negocio con el que trabajamos recupere tiempo, cometa menos errores y pueda crecer sin contratar solo para tareas repetitivas.",
    linkedin: "Ver perfil en LinkedIn",
  },

  contact: {
    eyebrow: "Contacto",
    title: "Hablemos de tu negocio",
    lead:
      "Cuéntanos qué te gustaría automatizar o qué proceso te quita más tiempo. Te responderemos en menos de 24-48 horas laborables.",
    phoneSoon: "Próximamente",
    location: "Ubicación",
    locationValue: "Barcelona, España",
    linkedin: "LinkedIn",
    seeProfile: "Ver perfil",
    interest: "¿Qué te interesa?",
    interestUnknown: "Aún no lo sé",
    interestPlan: "{name} (desde {price})",
    interestAutomation: "Una automatización suelta",
    message: "Mensaje",
    submit: "Enviar mensaje",
    submitting: "Enviando...",
    success: "Gracias. Hemos recibido tu mensaje y te responderemos en breve.",
    error: "No hemos podido enviar tu mensaje. Inténtalo de nuevo.",
    networkError: "No hemos podido enviar tu mensaje. Comprueba tu conexión e inténtalo de nuevo.",
    errorName: "Escribe tu nombre completo.",
    errorMessage: "Cuéntanos un poco más (mínimo 10 caracteres).",
    errorTooLong: "Este campo es demasiado largo.",
  },

  api: {
    tooMany: "Demasiadas solicitudes. Inténtalo de nuevo en unos minutos.",
    invalidRequest: "Solicitud no válida.",
    checkForm: "Revisa los datos del formulario.",
    invalidAnswers: "Respuestas no válidas.",
    guideNotFound: "Guía no encontrada.",
    contactFailed: "No hemos podido enviar tu mensaje. Escríbenos directamente a {email}.",
    quizFailed: "No hemos podido enviar tus datos. Escríbenos a {email}.",
    guideSaveFailed: "No hemos podido enviarte la guía. Escríbenos a {email}.",
    calcSaveFailed: "No hemos podido enviarte el informe. Escríbenos a {email}.",
    guideSendFailed: "No hemos podido enviarte el email. Revisa la dirección o escríbenos a {email}.",
  },

  blog: {
    teaserTitle: "Ideas para que tu negocio trabaje menos a mano",
    seeAll: "Ver todos los artículos",
    readingTime: "{minutes} min de lectura",
    title: "Blog: webs, CRM y automatización con IA para pymes",
    description:
      "Guías prácticas sobre páginas web, CRM a medida, automatizaciones con n8n e inteligencia artificial para pymes de Barcelona y alrededores. Con precios y casos reales.",
    h1: "Webs, CRM y automatización con IA, explicados sin rodeos",
    lead: "Lo que cuesta, lo que se puede automatizar y cómo lo montamos en empresas reales de Barcelona y alrededores.",
    articles: "Artículos",
    empty: "Muy pronto, los primeros artículos.",
    bottomCta: "¿Prefieres que te lo contemos para tu caso?",
    asideTitle: "¿Lo vemos para tu negocio?",
    asideText: "Cuéntanos cómo trabajáis hoy y te decimos qué automatizaríamos primero y cuánto costaría, sin compromiso.",
    toc: "En este artículo",
    keepReading: "Sigue leyendo",
    onlySpanish: "Este artículo solo está en español por ahora.",
    onlySpanishBadge: "En español",
    authorRole: "Fundador de Yidox Studio",
    authorBio: "Monta webs, CRM a medida y automatizaciones con IA para pymes de Barcelona y alrededores desde Martorell.",
  },

  guide: {
    calculatorLead: "¿Prefieres ver tus números?",
    calculatorLink: "Calcula cuántas horas pierdes al mes",
    title: "10 tareas que tu pyme puede automatizar este año",
    description: "Qué se puede automatizar, cuánto tiempo te devuelve cada tarea y cuánto cuesta ponerlo en marcha.",
    eyebrow: "Guía gratuita",
    seeInside: "Ver qué incluye",
    pageTitle: "Guía gratis: 10 tareas que tu pyme puede automatizar",
    pageDescription:
      "Descarga gratis la guía de Yidox Studio: 10 tareas que una pyme puede automatizar este año, con ejemplos reales, tiempo que ahorras y precio orientativo.",
    pageEyebrow: "Guía gratuita · PDF de {pages} páginas",
    pageLead: "Sin tecnicismos: qué se puede automatizar en tu negocio, cuánto tiempo recuperas y cuánto cuesta.",
    languageNote: "",
    inside: [
      "Las 10 tareas que más tiempo quitan en una pyme: mensajes, citas, pedidos, presupuestos, facturas, cobros…",
      "Qué pasa hoy y qué cambia al automatizar cada una, con un ejemplo real",
      "Cuánto tiempo te puede devolver cada tarea y cuánto cuesta ponerla en marcha",
      "Dos casos reales de negocios de Martorell y una tabla con lo que más conviene a cada sector",
      "Una hoja para marcar las tuyas y saber por cuál empezar",
    ],
    invalidLink: "Ese enlace de descarga no es válido. Déjanos tu email y te enviamos uno nuevo.",
    checkInbox: "¡Revisa tu correo!",
    sentTo: "Te hemos enviado la guía a {email}. Si en unos minutos no la ves, mira en «Promociones» o en spam.",
    consent: "Quiero recibir consejos y novedades de Yidox Studio por email (puedes darte de baja cuando quieras).",
    submit: "Enviarme la guía gratis",
    error: "No hemos podido enviarte la guía.",
    privacyNote: "Te la enviamos por email. Usamos tus datos para enviarte la guía y, solo si marcas la casilla, consejos y novedades.",
    coverEyebrow: "Guía gratuita · 2027",
    coverTitleStart: "10 tareas que tu pyme puede",
    coverTitleAccent: "automatizar",
    coverTitleEnd: "este año",
    coverAuthor: "Javier Andrés · Yidox Studio",
    unsubscribeTitle: "Darse de baja",
    unsubscribedTitle: "Te has dado de baja",
    unsubscribedText: "No te enviaremos más consejos ni novedades. Siento las molestias.",
    invalidTitle: "Enlace no válido",
    invalidText:
      "No hemos encontrado tu suscripción. Si quieres darte de baja, escríbenos a {email} y lo hacemos a mano.",
    confirmTitle: "¿Darte de baja?",
    confirmText: "Dejarás de recibir consejos y novedades de Yidox Studio por email.",
    confirmButton: "Sí, darme de baja",
  },

  quizPage: {
    title: "¿Qué necesita tu negocio? Test gratis en 1 minuto",
    description:
      "Responde 5 preguntas y descubre qué te conviene: web, CRM a medida o automatizaciones con IA, con precio orientativo. Gratis y sin compromiso.",
    eyebrow: "Test gratis · 1 minuto",
    h1: "¿Qué necesita tu negocio?",
    lead: "Cinco preguntas rápidas y te decimos qué te conviene y cuánto cuesta, sin rodeos.",
  },

  quiz: {
    progress: "Pregunta {step} de {total}",
    back: "← Atrás",
    next: "Siguiente",
    recommend: "Te recomendamos",
    noMonthly: "Precio sin IVA. Te damos el precio cerrado antes de empezar.",
    sectorExamples: "Ver ejemplos de tu sector",
    comparePacks: "Comparar todos los packs",
    restart: "Repetir el test",
    received: "¡Recibido!",
    receivedText:
      "Te respondemos en menos de 24-48 horas laborables con una propuesta para tu caso. Si lo prefieres, escríbenos ya por WhatsApp.",
    formTitle: "¿Te lo preparamos?",
    formLead: "Déjanos tus datos y te enviamos una propuesta con el precio cerrado para tu negocio. Sin compromiso.",
    comment: "¿Algo más que debamos saber?",
    submit: "Quiero mi propuesta",
    privacyNote: "Usamos tus datos solo para responderte.",
    error: "No hemos podido enviar tus datos.",
    whatsappMessage: "Hola, he hecho el test de vuestra web y me sale «{name}». Me gustaría más información.",
  },

  servicePage: {
    fromPlan: "Desde {price} + {monthly} · sin IVA",
    fromAutomation: "Desde {price} por automatización · sin IVA",
    includes: "Qué incluye",
    forWho: "Tiene más sentido si…",
    realProjects: "Proyectos reales",
    realAutomations: "Automatizaciones reales",
    basedOn: "Automatizaciones en las que nos basamos",
    allAutomations: "Ver todas las automatizaciones",
    howWeWork: "Cómo trabajamos",
    price: "Precio",
    comparePacks: "Comparar los tres packs",
    automationTitle: "Una automatización a medida",
    automationText:
      "Para una tarea concreta, conectada a las herramientas que ya usas. Si necesitas varias, o una web y un CRM, mira el Pack completo con IA.",
    automationNote: "sin IVA · el precio final depende de las herramientas que haya que conectar",
    seeFullPacks: "Ver los packs completos",
    guideEyebrow: "Guía gratuita",
    guideTitle: "¿No sabes por cuál empezar?",
    guideText: "Descarga «{title}»: ejemplos reales, tiempo que ahorras y precio orientativo de cada tarea.",
    guideButton: "Descargar la guía gratis",
    closing: "Cuéntanos qué necesitas y te damos el precio cerrado",
    otherServices: "Otros servicios",
    bySector: "Por sector",
    byTown: "Por zona",
    offerPlan: "{name}, desde {price} + {monthly} (sin IVA)",
    offerAutomation: "Automatización a medida desde {price} (sin IVA)",
  },

  sectorPage: {
    eyebrow: "{name} · Barcelona y alrededores",
    pains: "¿Te suena?",
    solutions: "Qué montamos",
    automationsBased: "Automatizaciones reales en las que nos basamos",
    automations: "Automatizaciones reales",
    recommended: "Pack recomendado",
    seePacks: "Ver los tres packs",
    closing: "Cuéntanos cómo trabajas y te decimos qué automatizaríamos primero",
    others: "Otros sectores",
  },

  townPage: {
    crumb: "Zonas",
    why: "Qué te ofrecemos en {name}",
    services: "Qué hacemos",
    sectors: "Sectores con los que más trabajamos",
    cases: "Proyectos reales en Martorell",
    casesNote: "Los tres son negocios de Martorell, a pocos kilómetros de {name}.",
    casesNoteHome: "Los tres son negocios de Martorell que ya trabajan con lo que hemos construido.",
    prices: "Precios claros",
    pricesNote: "Precios sin IVA. Te damos un precio cerrado antes de empezar.",
    automationName: "Automatización suelta",
    calcEyebrow: "Calculadora gratuita",
    calcTitle: "¿Cuántas horas pierdes al mes con tareas repetitivas?",
    calcText: "Calcúlalo en un minuto: horas, dinero y qué pack lo resolvería.",
    calcButton: "Abrir la calculadora",
    webOnly: "¿Solo necesitas la web? Mira diseño web en Martorell",
    closing: "Cuéntanos qué necesitas y te damos el precio cerrado",
    others: "Otras zonas",
  },

  calculator: {
    seoTitle: "Calculadora: cuántas horas pierde tu negocio en tareas repetitivas",
    seoDescription:
      "Calcula gratis cuántas horas y cuánto dinero pierde tu negocio cada mes contestando mensajes, gestionando citas y copiando datos a mano, y qué lo resolvería.",
    eyebrow: "Calculadora gratuita",
    title: "¿Cuántas horas pierdes al mes en tareas que se podrían automatizar?",
    intro: "Pon tus números (aproximados, sin pensarlo mucho) y te decimos cuánto tiempo y dinero se va cada mes y qué lo resolvería. El resultado sale al momento, sin dejar datos.",
    stepWork: "Tu día a día",
    stepMoney: "Tu hora y tus días",
    messagesPerDay: "Mensajes y llamadas que contestas a mano al día",
    messagesHelp: "WhatsApp, Instagram, correo y teléfono: preguntas de precios, horarios, disponibilidad…",
    minutesPerMessage: "Minutos de media por cada uno",
    tasksPerWeek: "Citas, pedidos o presupuestos que gestionas a mano a la semana",
    tasksHelp: "Apuntar una cita, confirmar un pedido, preparar un presupuesto, mandar un recordatorio…",
    minutesPerTask: "Minutos de media por cada uno",
    repetitiveHours: "Otras horas a la semana en tareas repetitivas",
    repetitiveHelp: "Copiar datos de un sitio a otro, actualizar hojas de cálculo, preparar informes…",
    hourlyCost: "Lo que vale una hora de tu trabajo (o de tu equipo)",
    hourlyHelp: "Si no lo sabes, piensa en lo que cobras por hora o en lo que pagas a quien lo hace.",
    daysPerWeek: "Días que trabajas a la semana",
    automatable: "¿Qué parte crees que se podría automatizar?",
    automatableHelp: "Lo eliges tú. Nosotros no prometemos un porcentaje: depende de cada negocio.",
    perMonth: "al mes",
    perYear: "al año",
    hoursUnit: "h",
    resultEyebrow: "Tu resultado",
    lostTitle: "Tiempo que se va en tareas repetitivas",
    lostMonth: "{hours} h al mes",
    lostMoney: "≈ {money} al mes · {yearMoney} al año",
    breakdown: "De dónde se va",
    areaMessages: "Mensajes y llamadas",
    areaTasks: "Citas, pedidos y presupuestos",
    areaRepetitive: "Otras tareas repetitivas",
    recoverTitle: "Si automatizas el {percent}%",
    recoverText: "Recuperarías unas {hours} h al mes, que son {money} al mes.",
    recommendTitle: "Lo que te recomendaríamos",
    recommendMessages: "Lo que más tiempo te quita son los mensajes. El Pack completo con IA incluye un agente que contesta 24 h por WhatsApp o en la web, además de la web y el CRM.",
    recommendTasks: "Lo que más tiempo te quita son las citas y los pedidos. Con la web + CRM a medida entran solos y los gestionas desde un panel.",
    recommendAutomation: "Para empezar, una automatización a medida de la tarea que más te repite, conectada a las herramientas que ya usas.",
    priceFrom: "Desde {price}",
    priceMonthly: "+ {monthly} de mantenimiento",
    noVat: "sin IVA",
    payback: "Con tus números, se pagaría en unos {months} meses.",
    paybackLong: "Con tus números, tardaría más de 3 años en pagarse. Puede que no te compense todavía: escríbenos y lo vemos.",
    paybackNone: "Con tus números, el ahorro no cubre el mantenimiento. Mejor empezar por algo más pequeño: escríbenos y lo vemos.",
    seePlan: "Ver qué incluye",
    disclaimer: "Es una estimación hecha con tus números y el porcentaje que has elegido. El precio final te lo damos cerrado antes de empezar.",
    emailTitle: "¿Te lo mandamos por email?",
    emailText: "Te enviamos el informe con tus números para que lo tengas a mano o se lo pases a tu socio. Es opcional.",
    submit: "Enviarme el informe",
    consent: "Quiero recibir consejos y novedades de Yidox Studio por email (máximo uno o dos al mes). Puedes darte de baja cuando quieras.",
    privacyNote: "Usamos tu email solo para enviarte el informe y, si lo marcas, consejos y novedades.",
    sent: "Listo. Te lo hemos enviado a {email}.",
    error: "No se ha podido enviar. Inténtalo de nuevo en un momento.",
    talk: "¿Lo vemos en una llamada?",
    talkText: "30 minutos, sin compromiso: miramos tus números y te decimos qué automatizaríamos primero.",
  },

  casePage: {
    location: "Ubicación",
    whatWeDid: "Qué hicimos",
    web: "Web",
    challenge: "El punto de partida",
    solution: "Qué hemos construido",
    gallery: "Así se ve",
    outcome: "Qué cambia en el día a día",
    cta: "¿Quieres algo así para tu negocio? Te contamos cómo lo haríamos.",
    others: "Otros casos",
  },

  automationsPage: {
    title: "Automatizaciones con n8n e IA: casos reales",
    description:
      "Flujos de n8n reales construidos por Yidox Studio: agentes de IA por WhatsApp, leads de la web al CRM, recordatorios de citas, seguimiento de clientes y más.",
    eyebrow: "Automatizaciones",
    h1: "Automatizaciones reales que ya están ahorrando trabajo",
    galleryEyebrow: "Automatizaciones con n8n",
    galleryTitle: "Casos reales de automatizaciones construidas por Yidox Studio",
    galleryLead:
      "n8n es la herramienta que usamos para conectar tus aplicaciones y automatizar procesos completos, sin depender de desarrollos a medida ni de licencias caras. Estos son flujos reales que hemos construido para negocios como el tuyo — cada proyecto se diseña a medida de tu operativa.",
    zoom: "Ver captura completa: {alt}",
    cta: "¿Alguno de estos casos se parece a lo que necesita tu empresa?",
  },

  legal: {
    updated: "Última actualización: {date}",
    privacy: {
      title: "Política de Privacidad",
      description:
        "Cómo Yidox Studio recoge, trata y protege los datos personales de los usuarios de este sitio web, conforme al RGPD y la LOPDGDD.",
      date: "diciembre de 2026",
      body: `## 1. Responsable del tratamiento

- Titular: {holder} (Yidox Studio)
- NIF: {nif}
- Email de contacto: {email}
- Domicilio: {address}

## 2. Datos que recogemos

A través del formulario de contacto de este sitio web recogemos:

- Nombre
- Dirección de email
- Empresa (opcional)
- El contenido del mensaje que nos envías

Si haces el test «¿Qué necesito?» y nos pides una propuesta, guardamos además tus respuestas al test y, si nos lo das, tu teléfono. Si pides nuestra guía gratuita, guardamos tu nombre, tu email, tu empresa (opcional), si has abierto el enlace de descarga y si has aceptado recibir consejos y novedades, con la fecha en que lo aceptaste. Si usas la calculadora, los números se calculan en tu navegador y no nos llega nada; solo si nos pides el informe por email guardamos tu nombre, tu email, tu empresa (opcional), los números que pusiste y el resultado, igual que con la guía.

Si reservas una llamada, guardamos tu nombre, tu email, tu teléfono, tu empresa (opcional), el día y la hora que elijas y lo que nos cuentes sobre el motivo. Si usas el asistente de la web, tus preguntas se envían a Anthropic para generar las respuestas; no guardamos la conversación salvo que le des tu nombre y un email o un teléfono para que te contactemos: en ese caso guardamos esos datos, un resumen de lo que necesitas y la conversación junto a tu solicitud. Para evitar abusos, contamos cuántos mensajes se envían al asistente cada día con el identificador anónimo diario que se explica a continuación.

No utilizamos cookies de analítica, publicidad ni seguimiento (ver nuestra [Política de Cookies](/cookies)). Por motivos de seguridad, registramos de forma temporal la dirección IP de origen de las solicitudes al formulario de contacto, únicamente para prevenir abuso y spam (limitación de frecuencia de envíos).

Para saber cuántas personas visitan la web contamos las páginas vistas sin cookies y sin guardar tu dirección IP: solo registramos la página, la web desde la que llegas, el tipo de dispositivo y la ciudad aproximada, junto a un identificador anónimo que cambia cada día y que no permite identificarte ni seguirte. Estos datos se borran pasado un año. Si ese mismo día nos envías una solicitud, haces el test, pides la guía o pulsas el botón de WhatsApp, apuntamos junto a ello desde dónde llegaste a la web (por ejemplo, Google o LinkedIn, y si fue desde una publicación concreta), para saber qué canales nos funcionan. Para esto tampoco usamos cookies.

## 3. Finalidad del tratamiento

Tratamos tus datos para:

- Responder a las consultas que nos envíes a través del formulario de contacto o del test.
- Hacerte la llamada que reserves y enviarte su confirmación por email.
- Contestar a tus preguntas en el asistente de la web.
- Enviarte por email la guía gratuita que nos pidas.
- Solo si lo has aceptado marcando la casilla correspondiente, enviarte consejos y novedades por email. Cada email incluye un enlace para darte de baja.
- Gestionar la relación comercial que, en su caso, se derive de tu consulta.
- Prevenir usos fraudulentos o abusivos del formulario de contacto.

## 4. Base legal

La base legal para el tratamiento de tus datos es tu consentimiento, otorgado al rellenar y enviar voluntariamente el formulario de contacto, así como nuestro interés legítimo en responder a las consultas recibidas. El envío de consejos y novedades se basa únicamente en tu consentimiento expreso (la casilla, que nunca está marcada por defecto), que puedes retirar en cualquier momento con el enlace de baja de cada email o escribiéndonos.

## 5. Destinatarios y encargados del tratamiento

Tus datos pueden ser tratados por los siguientes proveedores, como encargados del tratamiento:

- **Resend** (Resend Inc., EE. UU.) — para el envío de los emails de la web (avisos del formulario y del test, la guía gratuita y el informe de la calculadora). Al tratarse de una transferencia internacional de datos, se realiza con las garantías adecuadas previstas en el RGPD.
- **Anthropic** (Anthropic PBC, EE. UU.) — proveedor de la inteligencia artificial del asistente de la web: recibe las preguntas que escribes en él para generar las respuestas. Al tratarse de una transferencia internacional de datos, se realiza con las garantías adecuadas previstas en el RGPD.
- **Cloudflare, Inc.** — como proveedor de alojamiento (hosting) de este sitio web y de la base de datos donde se guardan las solicitudes, con las garantías adecuadas previstas en el RGPD.

No cedemos tus datos a terceros con fines comerciales o publicitarios.

## 6. Plazo de conservación

Conservamos tus datos únicamente durante el tiempo necesario para atender tu consulta o, en su caso, mientras se mantenga la relación comercial, y posteriormente durante los plazos legalmente exigibles. Puedes solicitar su supresión en cualquier momento (ver sección 7).

## 7. Tus derechos

Puedes ejercer en cualquier momento tus derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad de tus datos, escribiendo a [{email}](mailto:{email}). También tienes derecho a presentar una reclamación ante la Agencia Española de Protección de Datos ([www.aepd.es](https://www.aepd.es)) si consideras que el tratamiento de tus datos no se ajusta a la normativa vigente.

## 8. Seguridad

Este sitio web se sirve exclusivamente mediante HTTPS y aplica cabeceras de seguridad HTTP estándar (HSTS, Content-Security-Policy, entre otras) para proteger la confidencialidad e integridad de la información transmitida.`,
    },
    cookies: {
      title: "Política de Cookies",
      description: "Qué cookies utiliza el sitio web de Yidox Studio y cómo puedes gestionarlas.",
      date: "diciembre de 2026",
      body: `## 1. ¿Qué son las cookies?

Las cookies son pequeños archivos de texto que un sitio web puede guardar en tu navegador para recordar información sobre tu visita, como tus preferencias o tu actividad de navegación.

## 2. Cookies que utiliza este sitio web

**{domain} no utiliza cookies de analítica, de publicidad ni de seguimiento de ningún tipo.** No instalamos Google Analytics ni compartimos datos de navegación con redes publicitarias. Contamos las visitas con un sistema propio que no usa cookies ni guarda nada en tu dispositivo (más detalles en la Política de Privacidad).

La única cookie que puede guardarse es **yx-lang**, una cookie técnica que recuerda el idioma que eliges en el selector de idioma (español, catalán o inglés). Solo se crea si cambias de idioma, no contiene datos personales y caduca al cabo de un año. Al ser necesaria para recordar tu preferencia, no requiere consentimiento.

Si usas el asistente de la web, la conversación se guarda en el almacenamiento temporal de tu navegador (sessionStorage) para no perderla al cambiar de página. No es una cookie, no se envía a ningún sitio por sí sola y se borra al cerrar la pestaña.

El único dato técnico que procesamos al margen de las cookies es la dirección IP de las solicitudes al formulario de contacto, usada de forma temporal para evitar abusos (spam), tal como se explica en nuestra [Política de Privacidad](/privacidad).

## 3. Si esto cambia en el futuro

Si en el futuro incorporamos herramientas de analítica, medición o publicidad que requieran el uso de cookies no esenciales, actualizaremos esta política e implementaremos un aviso de consentimiento de cookies antes de activarlas, conforme a la normativa española y europea vigente.

## 4. Cómo gestionar las cookies en tu navegador

Puedes configurar tu navegador para bloquear o eliminar cualquier cookie en cualquier momento desde su configuración de privacidad (Chrome, Firefox, Safari, Edge, etc.).

## 5. Contacto

Si tienes cualquier duda sobre esta Política de Cookies, escríbenos a [{email}](mailto:{email}).`,
    },
    notice: {
      title: "Aviso Legal",
      description:
        "Información legal de Yidox Studio: identidad del titular, condiciones de uso del sitio web y propiedad intelectual.",
      date: "diciembre de 2026",
      body: `## 1. Datos identificativos

En cumplimiento del artículo 10 de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se informa de los siguientes datos del titular de este sitio web:

- Nombre comercial: Yidox Studio
- Titular: {holder}
- NIF: {nif}
- Domicilio: {address}
- Email de contacto: {email}
- Teléfono: {phone}
- Sitio web: {site}

## 2. Objeto

Este sitio web tiene como finalidad informar sobre los servicios de Yidox Studio como agencia de inteligencia artificial y automatización de procesos para pequeñas y medianas empresas, y facilitar el contacto de potenciales clientes con la empresa.

## 3. Condiciones de uso

El acceso y uso de este sitio web atribuye la condición de usuario e implica la aceptación de las condiciones incluidas en este Aviso Legal. El usuario se compromete a hacer un uso adecuado de los contenidos del sitio y a no emplearlos para incurrir en actividades ilícitas, ilegales o contrarias a la buena fe y al orden público.

## 4. Propiedad intelectual e industrial

El diseño del sitio web, su código fuente, logotipos, marcas y demás signos distintivos que aparecen en el mismo son propiedad de Yidox Studio o de sus legítimos licenciantes, y están protegidos por los correspondientes derechos de propiedad intelectual e industrial. Queda prohibida su reproducción, distribución o transformación sin autorización expresa.

## 5. Alojamiento del sitio web

Este sitio web está alojado por Cloudflare, Inc., proveedor de infraestructura en la nube para aplicaciones web.

## 6. Legislación aplicable

Las presentes condiciones se rigen por la legislación española. Para la resolución de cualquier controversia que pudiera surgir en relación con este sitio web, las partes se someterán a los Juzgados y Tribunales que correspondan conforme a derecho.

## 7. Más información

Para cualquier duda sobre este Aviso Legal, puedes escribirnos a [{email}](mailto:{email}). Consulta también nuestra [Política de Privacidad](/privacidad) y nuestra [Política de Cookies](/cookies).`,
    },
  },

  emails: {
    guide: {
      subject: "{name}, aquí tienes tu guía de automatización",
      preheader: "Tu guía ya está lista. Y un consejo para sacarle partido en 10 minutos.",
      eyebrow: "Tu guía gratuita está lista",
      heading: "Aquí tienes tu guía, {name}",
      intro: "Gracias por descargar «{title}». Son {pages} páginas que se leen en unos 10 minutos.",
      languageNote: "",
      coverAlt: "Portada de la guía",
      download: "Descargar la guía (PDF)",
      insideTitle: "Qué vas a encontrar",
      items: [
        { title: "10 tareas explicadas sin tecnicismos", text: "Qué pasa hoy, qué cambia al automatizarla, cuánto tiempo recuperas y cuánto cuesta." },
        { title: "2 casos reales de Martorell", text: "Cómo lo han hecho Raquel Estilistas y Nodus Maker, y qué les ha cambiado." },
        { title: "Una hoja para saber por dónde empezar", text: "Marca tus tareas, calcula las horas al mes y elige la primera." },
      ],
      tipTitle: "Un consejo antes de leerla",
      tip1:
        "En la página 8 tienes una hoja para apuntar cuántos minutos te quita cada tarea. Rellénala con tus números: es la forma más rápida de ver dónde estás perdiendo tiempo (y clientes).",
      tip2: "Si quieres, hazle una foto y mándamela por WhatsApp. Te digo por cuál empezaría yo y cuánto costaría, sin compromiso.",
      signRole: "Fundador de Yidox Studio",
      whatsapp: "Escribir por WhatsApp",
      whatsappMessage: "Hola Javier, he descargado la guía de automatización y me gustaría comentarte algo.",
      booking: "Reservar una llamada",
      tagline: "Yidox Studio · Agencia de inteligencia artificial para empresas",
      footerMarketing:
        "Recibes este email porque pediste la guía en nuestra web y aceptaste recibir consejos y novedades. {link}.",
      unsubscribe: "Darme de baja",
      footerNoMarketing: "Recibes este email porque pediste la guía en nuestra web. No te enviaremos nada más si no lo pides.",
      textHello: "Hola, {name}:",
      textIntro: "Gracias por descargar «{title}». Aquí la tienes (PDF de {pages} páginas):",
      textTip:
        "Un consejo: en la página 8 tienes una hoja para apuntar cuántos minutos te quita cada tarea. Si quieres, hazle una foto y mándamela por WhatsApp; te digo por cuál empezaría yo y cuánto costaría, sin compromiso.",
      textBye: "Un saludo,",
      textMarketing: "Recibes este email porque pediste la guía y aceptaste recibir novedades. Para darte de baja: {url}",
      textNoMarketing: "Recibes este email porque pediste la guía en nuestra web.",
    },
    calculator: {
      subject: "{name}, tu resultado de la calculadora: {hours} h al mes",
      preheader: "Tus números, lo que podrías recuperar y por dónde empezaríamos.",
      eyebrow: "Tu resultado de la calculadora",
      heading: "{name}, esto es lo que se te va cada mes",
      lost: "{hours} h al mes en tareas repetitivas",
      lostMoney: "≈ {money} al mes · {yearMoney} al año",
      inputsTitle: "Los números que pusiste",
      inputMessages: "{count} mensajes y llamadas al día, {minutes} min cada uno",
      inputTasks: "{count} citas, pedidos o presupuestos a la semana, {minutes} min cada uno",
      inputRepetitive: "{hours} h a la semana en otras tareas repetitivas",
      inputCost: "{money} la hora · {days} días a la semana",
      recoverTitle: "Si automatizas el {percent}%",
      recoverText: "Recuperarías unas {hours} h al mes ({money} al mes).",
      recommendTitle: "Por dónde empezaríamos",
      tipTitle: "Mi consejo",
      tip: "Contéstame a este email o escríbeme por WhatsApp con la tarea que más te repite. Te digo cómo la automatizaría y cuánto costaría, sin compromiso.",
      disclaimer: "Es una estimación hecha con tus números. El precio final te lo damos cerrado antes de empezar.",
      footerNoMarketing: "Recibes este email porque pediste el informe de la calculadora en nuestra web. No te enviaremos nada más si no lo pides.",
      footerMarketing: "Recibes este email porque pediste el informe de la calculadora y aceptaste recibir consejos y novedades. {link}.",
      textMarketing: "Recibes este email porque pediste el informe y aceptaste recibir novedades. Para darte de baja: {url}",
      textNoMarketing: "Recibes este email porque pediste el informe de la calculadora en nuestra web.",
      whatsappMessage: "Hola Javier, he usado la calculadora de la web y me gustaría comentarte mis números.",
    },
  },
};

export type UiText = typeof ui;
