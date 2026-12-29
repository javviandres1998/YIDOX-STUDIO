-- Prospección: empresas objetivo importadas desde Excel/CSV, con su propio tablero.
-- Cuando una se interesa, pasa a clientes + oportunidad del embudo (client_id, lead_id).

CREATE TABLE prospect_imports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  filename TEXT,
  total INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL DEFAULT 0,
  duplicates INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE prospects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  sector TEXT,            -- uno de CLIENT_SECTORS (detectado de la categoría)
  category TEXT,          -- categoría original (p. ej. la de Google Maps)
  city TEXT,
  address TEXT,
  website TEXT,
  phone TEXT,
  email TEXT,
  contact_name TEXT,
  google_rating REAL,
  google_reviews INTEGER,
  employees INTEGER,
  notes TEXT,
  -- por_contactar · contactado · respondio · interesado · descartado · sin_respuesta
  status TEXT NOT NULL DEFAULT 'por_contactar',
  score INTEGER NOT NULL DEFAULT 0,
  score_manual INTEGER,   -- si lo corriges a mano, manda sobre el automático
  attempts INTEGER NOT NULL DEFAULT 0,
  first_contact_at TEXT,
  last_contact_at TEXT,
  next_action_date TEXT,  -- seguimiento pendiente (YYYY-MM-DD)
  discard_reason TEXT,
  dedupe_key TEXT NOT NULL,
  import_id INTEGER REFERENCES prospect_imports(id) ON DELETE SET NULL,
  client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
  lead_id INTEGER REFERENCES leads(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE UNIQUE INDEX idx_prospects_dedupe ON prospects(dedupe_key);
CREATE INDEX idx_prospects_status ON prospects(status, next_action_date);

CREATE TABLE prospect_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  prospect_id INTEGER NOT NULL REFERENCES prospects(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,     -- whatsapp · email · nota · estado · sistema
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_prospect_events ON prospect_events(prospect_id, created_at);
