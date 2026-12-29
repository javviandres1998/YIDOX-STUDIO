-- Bloque 3: accesos de cada cliente (contraseñas cifradas) y dispositivos que reciben avisos.

-- Accesos: dominio, hosting, correo, panel de la web, redes… La contraseña se guarda
-- cifrada con AES-GCM (clave VAULT_KEY, secreto de Cloudflare); nunca en claro.
CREATE TABLE client_access (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  kind TEXT NOT NULL DEFAULT 'otro',
  label TEXT NOT NULL,
  url TEXT,
  username TEXT,
  secret_enc TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_client_access_client ON client_access(client_id);

-- Móviles y ordenadores donde el CRM puede enviar notificaciones (Web Push).
CREATE TABLE push_subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  device TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_sent_at TEXT
);
