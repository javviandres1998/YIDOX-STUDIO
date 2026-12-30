-- Clics en botones de la web (de momento, WhatsApp). Igual que las visitas:
-- sin cookies ni datos personales, solo qué botón, en qué página y qué día.
CREATE TABLE site_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  day TEXT NOT NULL,          -- YYYY-MM-DD en hora de España
  created_at INTEGER NOT NULL,
  kind TEXT NOT NULL,         -- whatsapp
  path TEXT
);
CREATE INDEX idx_site_events_day ON site_events (day, kind);
