-- Personas que piden una guía gratuita de la web. No son clientes todavía:
-- se pasan al embudo a mano desde el CRM cuando hay interés.
CREATE TABLE downloads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guide TEXT NOT NULL,                 -- slug de la guía (src/data/guides.ts)
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT,
  marketing INTEGER NOT NULL DEFAULT 0, -- 1 = marcó la casilla de recibir novedades
  marketing_at TEXT,                    -- cuándo dio el permiso (prueba del consentimiento)
  unsubscribed_at TEXT,                 -- cuándo se dio de baja
  token TEXT NOT NULL UNIQUE,           -- enlace personal de descarga y de baja
  requests INTEGER NOT NULL DEFAULT 1,  -- veces que la ha pedido
  downloads INTEGER NOT NULL DEFAULT 0, -- veces que ha abierto el enlace del email
  first_download_at TEXT,
  lead_id INTEGER,                      -- oportunidad creada al pasarla al embudo
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE UNIQUE INDEX idx_downloads_guide_email ON downloads (guide, email);
CREATE INDEX idx_downloads_created ON downloads (created_at);
