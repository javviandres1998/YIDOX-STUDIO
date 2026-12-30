-- Blog con n8n: lista de temas para los borradores semanales y post de LinkedIn de cada artículo.

CREATE TABLE blog_topics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,                       -- título de trabajo del artículo
  keyword TEXT NOT NULL,                     -- búsqueda de Google a la que apunta
  sector TEXT,                               -- peluquerias | clinicas-fisioterapia | inmobiliarias | distribuidores-industria | general
  angle TEXT NOT NULL DEFAULT '',            -- enfoque e ideas que debe cubrir
  status TEXT NOT NULL DEFAULT 'pendiente',  -- pendiente | usado
  used_post_id INTEGER REFERENCES posts(id) ON DELETE SET NULL,
  used_at TEXT,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_blog_topics_next ON blog_topics (status, sort, id);

ALTER TABLE posts ADD COLUMN source TEXT NOT NULL DEFAULT 'manual';  -- manual | n8n
ALTER TABLE posts ADD COLUMN topic_id INTEGER;
ALTER TABLE posts ADD COLUMN linkedin_text TEXT;
ALTER TABLE posts ADD COLUMN linkedin_status TEXT;                   -- NULL | esperando | listo | publicado
ALTER TABLE posts ADD COLUMN linkedin_at TEXT;
ALTER TABLE posts ADD COLUMN linkedin_photo TEXT;                    -- idea de foto o portada para el post
ALTER TABLE posts ADD COLUMN review_notes TEXT;                      -- cifras que n8n no ha podido comprobar

INSERT INTO blog_topics (title, keyword, sector, angle, sort) VALUES
  ('¿Cuánto cuesta un CRM a medida para una pyme?', 'precio crm a medida', 'general',
   'Qué incluye un CRM a medida frente a uno de suscripción (HubSpot, Holded...), de qué depende el precio, cuándo compensa. Usar el pack Web + CRM (desde 1.990 € + 69 €/mes).', 10),
  ('Chatbot de WhatsApp para empresas: qué puede hacer y qué no', 'chatbot whatsapp empresa', 'general',
   'Diferencia entre respuestas automáticas y un agente de IA, la API oficial de WhatsApp Business, casos de uso reales (citas, preguntas frecuentes, avisos), cuándo pasar a una persona.', 20),
  ('Reservas online para peluquerías: cómo dejar de coger el teléfono', 'reservas online peluqueria', 'peluquerias',
   'Problema de las llamadas mientras cortas, reservas 24 h, recordatorios por WhatsApp para reducir ausencias. Caso real de Raquel Estilistas.', 30),
  ('Qué es n8n y para qué lo puede usar una pyme', 'que es n8n', 'general',
   'Explicación sencilla de n8n, ejemplos de automatizaciones (correo a CRM, avisos, informes), diferencias con Zapier y Make, dónde se aloja.', 40),
  ('Programa de gestión para peluquerías: qué debe tener', 'programa gestion peluqueria', 'peluquerias',
   'Agenda, fichas de clientas, caja, fichajes, avisos. Comprar uno genérico o hacerlo a medida. Caso real de Raquel Estilistas.', 50),
  ('Cómo responder en minutos a los contactos de Idealista y Fotocasa', 'responder leads idealista', 'inmobiliarias',
   'Por qué la velocidad de respuesta importa, cómo un sistema recoge los contactos de los portales, los clasifica y responde al momento; seguimiento automático.', 60),
  ('Seguimiento automático de presupuestos: deja de perder ventas por olvido', 'seguimiento presupuestos automatico', 'general',
   'Presupuestos que se quedan sin respuesta, recordatorios programados, estados en un embudo, avisos al móvil.', 70),
  ('Diseño web en Martorell: qué debe tener la web de un negocio local', 'diseño web martorell', 'general',
   'Web rápida en el móvil, SEO local, ficha de Google, formulario y WhatsApp. Pack Web + SEO local (desde 590 € + 29 €/mes). Casos reales de la zona.', 80),
  ('SEO local en el Baix Llobregat: cómo salir en Google Maps', 'seo local baix llobregat', 'general',
   'Perfil de Empresa de Google, reseñas, páginas por servicio y zona, datos coherentes. Pasos concretos que puede hacer el propio negocio.', 90),
  ('Cambiar de web sin perder Google: cómo migrar desde WordPress', 'migrar wordpress sin perder seo', 'general',
   'Redirecciones, mantener direcciones, sitemap, Search Console. Caso real de SomTravelers.', 100),
  ('Automatizar facturas y cobros en una pyme sin cambiar de gestoría', 'automatizar facturas pyme', 'distribuidores-industria',
   'Avisos de cobros vencidos, registro de pagos, enviar documentos a la gestoría. Mencionar VeriFactu sin prometer emitir facturas legales.', 110),
  ('Agente de IA o chatbot tradicional: cuál necesita tu negocio', 'agente ia vs chatbot', 'general',
   'Árbol de opciones frente a IA que entiende lenguaje natural, conectada a tu agenda o CRM, límites y supervisión humana. Pack completo con IA (desde 4.490 € + 129 €/mes).', 120);
