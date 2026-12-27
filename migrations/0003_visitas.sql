-- Visitas a la web, sin cookies: no se guarda la IP, solo un identificador
-- anónimo que cambia cada día (sirve para contar visitantes distintos).
CREATE TABLE page_views (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  day TEXT NOT NULL,          -- YYYY-MM-DD en hora de España
  created_at INTEGER NOT NULL,
  path TEXT NOT NULL,
  source TEXT,       -- Google, Instagram, Directo…
  device TEXT NOT NULL,       -- Móvil, Ordenador, Tablet
  country TEXT,
  city TEXT,
  visitor TEXT NOT NULL       -- hash diario, no reversible
);
CREATE INDEX idx_page_views_day ON page_views (day);
CREATE INDEX idx_page_views_day_visitor ON page_views (day, visitor);
