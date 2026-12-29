-- Ventas: fichas de cliente, oportunidades con valor (embudo) e historial de cada cliente.

CREATE TABLE clients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,                 -- empresa (o la persona, si no hay empresa)
  contact_name TEXT,
  email TEXT COLLATE NOCASE,
  phone TEXT,
  sector TEXT,
  city TEXT,
  website TEXT,
  notes TEXT,
  src_lead_id INTEGER,                -- solo para el paso de datos de esta migración
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_clients_email ON clients (email);
CREATE INDEX idx_clients_name ON clients (name COLLATE NOCASE);

-- Las solicitudes pasan a ser oportunidades de venta de un cliente.
ALTER TABLE leads ADD COLUMN client_id INTEGER REFERENCES clients (id) ON DELETE CASCADE;
ALTER TABLE leads ADD COLUMN title TEXT;
ALTER TABLE leads ADD COLUMN value_once REAL NOT NULL DEFAULT 0;
ALTER TABLE leads ADD COLUMN value_monthly REAL NOT NULL DEFAULT 0;
ALTER TABLE leads ADD COLUMN expected_close TEXT;
ALTER TABLE leads ADD COLUMN lost_reason TEXT;
ALTER TABLE leads ADD COLUMN stage_changed_at TEXT;
ALTER TABLE leads ADD COLUMN position REAL NOT NULL DEFAULT 0;
CREATE INDEX idx_leads_client ON leads (client_id);

-- Un cliente por email (o por solicitud, si no dejó email).
INSERT INTO clients (name, contact_name, email, phone, src_lead_id, created_at, updated_at)
SELECT
  COALESCE(NULLIF(TRIM(company), ''), name),
  name,
  NULLIF(TRIM(email), ''),
  phone,
  MIN(id),
  MIN(created_at),
  MAX(updated_at)
FROM leads
GROUP BY CASE WHEN TRIM(email) <> '' THEN LOWER(TRIM(email)) ELSE 'lead:' || id END;

UPDATE leads SET client_id = (
  SELECT c.id FROM clients c
  WHERE (TRIM(leads.email) <> '' AND c.email = TRIM(leads.email)) OR c.src_lead_id = leads.id
  ORDER BY c.id LIMIT 1
);
UPDATE leads SET stage_changed_at = updated_at, position = id;
ALTER TABLE clients DROP COLUMN src_lead_id;

-- Historial del cliente: notas, llamadas, reuniones y lo que hace el propio CRM.
CREATE TABLE activities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  lead_id INTEGER REFERENCES leads (id) ON DELETE SET NULL,
  kind TEXT NOT NULL DEFAULT 'nota',  -- nota | llamada | email | reunion | whatsapp | sistema
  body TEXT NOT NULL,
  author TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_activities_client ON activities (client_id, created_at);

INSERT INTO activities (client_id, lead_id, kind, body, author, created_at)
SELECT l.client_id, n.lead_id, 'nota', n.body, n.author, n.created_at
FROM lead_notes n JOIN leads l ON l.id = n.lead_id
WHERE l.client_id IS NOT NULL;

INSERT INTO activities (client_id, lead_id, kind, body, created_at)
SELECT client_id, id, 'sistema',
  CASE WHEN source = 'web' THEN 'Solicitud recibida desde la web' ELSE 'Oportunidad creada (' || source || ')' END,
  created_at
FROM leads WHERE client_id IS NOT NULL;
