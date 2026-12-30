-- Idiomas de la web (español, catalán e inglés).

-- Textos de la web cambiados desde el CRM. Cada fila sustituye un texto de la web en un idioma.
-- needs_review = 1: el texto en español cambió y esta traducción hay que revisarla.
CREATE TABLE site_texts (
  lang TEXT NOT NULL,
  path TEXT NOT NULL,
  value TEXT NOT NULL,
  needs_review INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (lang, path)
);

-- Traducciones de los artículos del blog.
CREATE TABLE post_translations (
  post_id INTEGER NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
  lang TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  published INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (post_id, lang)
);

-- En qué idioma llegó cada solicitud y cada descarga de la guía.
ALTER TABLE leads ADD COLUMN lang TEXT NOT NULL DEFAULT 'es';
ALTER TABLE downloads ADD COLUMN lang TEXT NOT NULL DEFAULT 'es';
