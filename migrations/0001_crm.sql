-- CRM de Yidox Studio: acceso, solicitudes, presupuestos y ajustes de la web.

CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE login_codes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL COLLATE NOCASE,
  code_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  used INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_login_codes_email ON login_codes (email, created_at);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL COLLATE NOCASE,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT,
  phone TEXT,
  interest TEXT,
  message TEXT,
  source TEXT NOT NULL DEFAULT 'web',
  status TEXT NOT NULL DEFAULT 'nuevo',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_leads_status ON leads (status, created_at);

CREATE TABLE lead_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_id INTEGER NOT NULL REFERENCES leads (id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  author TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'Servicios',
  price REAL NOT NULL DEFAULT 0,
  billing TEXT NOT NULL DEFAULT 'unico', -- unico | mensual
  sort INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE quotes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_id INTEGER REFERENCES leads (id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  client_name TEXT,
  client_company TEXT,
  items TEXT NOT NULL DEFAULT '[]',
  discount_type TEXT NOT NULL DEFAULT 'pct', -- pct | eur
  discount_value REAL NOT NULL DEFAULT 0,
  include_vat INTEGER NOT NULL DEFAULT 1,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'borrador', -- borrador | enviado | aceptado | rechazado
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE seasons (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  effect TEXT NOT NULL,
  start_md TEXT, -- MM-DD (NULL = fecha calculada, p. ej. Black Friday)
  end_md TEXT,
  enabled INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE black_friday (
  year INTEGER PRIMARY KEY,
  discounts TEXT NOT NULL, -- {"web":15,"web-crm":20,"completo":10}
  status TEXT NOT NULL DEFAULT 'pendiente', -- pendiente | aprobado | rechazado
  decided_at TEXT
);

-- Fechas especiales (se pueden cambiar desde el CRM).
INSERT INTO seasons (slug, name, effect, start_md, end_md, sort) VALUES
  ('sanvalentin', 'San Valentín', 'corazones', '02-10', '02-14', 1),
  ('santjordi', 'Sant Jordi', 'rosas', '04-20', '04-23', 2),
  ('halloween', 'Halloween', 'murcielagos', '10-25', '10-31', 3),
  ('blackfriday', 'Black Friday', 'porcentajes', NULL, NULL, 4),
  ('navidad', 'Navidad', 'nieve', '12-01', '12-30', 5),
  ('nochevieja', 'Nochevieja y Año Nuevo', 'fuegos', '12-31', '01-01', 6),
  ('reyes', 'Reyes', 'reyes', '01-02', '01-06', 7);

-- Catálogo de la calculadora (precios sin IVA, de oficina-virtual/memoria/precios.md).
INSERT INTO services (name, description, category, price, billing, sort) VALUES
  ('Pack Web + SEO local', 'Web a medida de hasta 5 secciones, SEO local, formulario, dominio, hosting y SSL', 'Packs', 590, 'unico', 1),
  ('Mantenimiento Web + SEO local', 'Hosting, copias, soporte y pequeños cambios (obligatorio el primer año)', 'Packs', 29, 'mensual', 2),
  ('Pack Web + CRM a medida', 'Todo lo de Web + SEO local, CRM a medida, reservas o pedidos online, estadísticas y web editable', 'Packs', 1990, 'unico', 3),
  ('Mantenimiento Web + CRM', 'Hosting, copias, soporte y pequeños cambios (obligatorio el primer año)', 'Packs', 69, 'mensual', 4),
  ('Pack completo con IA', 'Todo lo de Web + CRM, agente de IA 24 h, WhatsApp, automatizaciones n8n, caja, facturas y fichajes', 'Packs', 4490, 'unico', 5),
  ('Mantenimiento Pack completo', 'Hosting, copias, soporte y pequeños cambios (obligatorio el primer año)', 'Packs', 129, 'mensual', 6),
  ('Web a medida', 'Web suelta, como el pack Web + SEO local', 'Servicios sueltos', 590, 'unico', 10),
  ('Automatización con n8n', 'Precio de partida; depende de la complejidad', 'Servicios sueltos', 600, 'unico', 11),
  ('Agente de IA (WhatsApp o web)', 'Se valora en reunión: pon el precio en la línea', 'Servicios sueltos', 0, 'unico', 12),
  ('CRM o panel a medida', 'Se valora en reunión: pon el precio en la línea', 'Servicios sueltos', 0, 'unico', 13),
  ('Mantenimiento web', 'Hosting, copias de seguridad y pequeños cambios', 'Mantenimiento', 29, 'mensual', 20),
  ('Mantenimiento web + automatizaciones', 'Lo anterior más vigilar y ajustar las automatizaciones', 'Mantenimiento', 49, 'mensual', 21);
