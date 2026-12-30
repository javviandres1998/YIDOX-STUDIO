-- Blog: artículos que se escriben y publican desde el CRM.
CREATE TABLE posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  keyword TEXT,
  body TEXT NOT NULL DEFAULT '',
  tone TEXT NOT NULL DEFAULT 'coral',      -- coral | teal | indigo | sand (color de la portada)
  status TEXT NOT NULL DEFAULT 'borrador', -- borrador | publicado
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_posts_status ON posts (status, published_at);
