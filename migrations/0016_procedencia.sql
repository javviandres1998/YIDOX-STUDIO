-- Procedencia de cada visita y de lo que consigue (solicitudes, descargas, clics en WhatsApp).
-- Sin cookies: se relaciona por el identificador anónimo del día, igual que las visitas.
ALTER TABLE page_views ADD COLUMN campaign TEXT;     -- utm_campaign (p. ej. post-12 para un post de LinkedIn)
ALTER TABLE leads ADD COLUMN visit_source TEXT;      -- Google, LinkedIn, Directo…
ALTER TABLE leads ADD COLUMN visit_campaign TEXT;
ALTER TABLE downloads ADD COLUMN visit_source TEXT;
ALTER TABLE downloads ADD COLUMN visit_campaign TEXT;
ALTER TABLE site_events ADD COLUMN source TEXT;
ALTER TABLE site_events ADD COLUMN campaign TEXT;
CREATE INDEX idx_page_views_campaign ON page_views (campaign) WHERE campaign IS NOT NULL;
