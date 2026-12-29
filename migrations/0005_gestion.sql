-- Después de vender: proyectos en curso, cuotas de mantenimiento, cobros y archivos.

CREATE TABLE projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  lead_id INTEGER REFERENCES leads (id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  phase TEXT NOT NULL DEFAULT 'arranque',  -- arranque | diseno | desarrollo | revision | entregado
  start_date TEXT NOT NULL DEFAULT (date('now')),
  due_date TEXT,
  delivered_at TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_projects_client ON projects (client_id);
CREATE INDEX idx_projects_phase ON projects (phase, due_date);
CREATE UNIQUE INDEX idx_projects_lead ON projects (lead_id) WHERE lead_id IS NOT NULL;

CREATE TABLE project_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  sort INTEGER NOT NULL DEFAULT 0,
  done_at TEXT
);
CREATE INDEX idx_project_tasks ON project_tasks (project_id, sort);

-- Cuotas mensuales. El primer año (12 meses) cuenta desde la entrega del proyecto.
CREATE TABLE subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  lead_id INTEGER REFERENCES leads (id) ON DELETE SET NULL,
  project_id INTEGER REFERENCES projects (id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  amount REAL NOT NULL DEFAULT 0,           -- €/mes, sin IVA
  status TEXT NOT NULL DEFAULT 'pendiente', -- pendiente (aún sin entregar) | activa | pausada | cancelada
  start_date TEXT,                          -- primer mes que se cobra
  renewal_date TEXT,                        -- fin del compromiso actual (12 meses)
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_subscriptions_client ON subscriptions (client_id);
CREATE UNIQUE INDEX idx_subscriptions_lead ON subscriptions (lead_id) WHERE lead_id IS NOT NULL;

-- Cobros: lo que te tienen que pagar. Las facturas legales se emiten fuera del CRM;
-- aquí solo se apunta su número y se guarda el PDF.
CREATE TABLE payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  lead_id INTEGER REFERENCES leads (id) ON DELETE SET NULL,
  project_id INTEGER REFERENCES projects (id) ON DELETE SET NULL,
  subscription_id INTEGER REFERENCES subscriptions (id) ON DELETE CASCADE,
  period TEXT,                              -- AAAA-MM para las cuotas mensuales
  kind TEXT NOT NULL DEFAULT 'otro',        -- senal | entrega | cuota | otro
  concept TEXT NOT NULL,
  amount REAL NOT NULL DEFAULT 0,           -- sin IVA
  due_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendiente', -- pendiente | cobrado
  paid_at TEXT,
  method TEXT,
  invoice_number TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_payments_status ON payments (status, due_date);
CREATE INDEX idx_payments_client ON payments (client_id);
CREATE UNIQUE INDEX idx_payments_period ON payments (subscription_id, period) WHERE subscription_id IS NOT NULL;
CREATE UNIQUE INDEX idx_payments_lead_kind ON payments (lead_id, kind) WHERE lead_id IS NOT NULL AND kind IN ('senal', 'entrega');

-- Archivos guardados en Cloudflare R2 (facturas en PDF y, más adelante, contratos y documentos).
CREATE TABLE files (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER REFERENCES clients (id) ON DELETE CASCADE,
  payment_id INTEGER REFERENCES payments (id) ON DELETE SET NULL,
  project_id INTEGER REFERENCES projects (id) ON DELETE SET NULL,
  kind TEXT NOT NULL DEFAULT 'documento',   -- factura | contrato | documento
  name TEXT NOT NULL,
  storage_key TEXT NOT NULL UNIQUE,
  size INTEGER NOT NULL DEFAULT 0,
  content_type TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_files_client ON files (client_id);
CREATE INDEX idx_files_payment ON files (payment_id);
