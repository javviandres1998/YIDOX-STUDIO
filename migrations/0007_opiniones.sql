-- Opiniones de clientes: se piden con un enlace personal y se publican en la web solo si las apruebas.

CREATE TABLE testimonials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
  project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
  author TEXT NOT NULL,
  role TEXT,
  company TEXT,
  quote TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  -- pendiente (recibida, sin revisar) · publicado (sale en la web) · oculto
  status TEXT NOT NULL DEFAULT 'pendiente',
  -- El cliente marcó que se puede publicar (las añadidas a mano cuentan como sí).
  consent INTEGER NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'cliente',
  position INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_testimonials_status ON testimonials(status, position);

-- Enlaces personales para dejar la opinión (/opinion/<token>), uno por petición.
CREATE TABLE review_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT NOT NULL UNIQUE,
  client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
  sent_via TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  opened_at TEXT,
  answered_at TEXT
);
CREATE INDEX idx_review_requests_client ON review_requests(client_id);
