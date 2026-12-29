-- Conexión con n8n: referencia externa (p. ej. id del correo de Gmail) para no duplicar solicitudes.
ALTER TABLE leads ADD COLUMN external_ref TEXT;
CREATE UNIQUE INDEX idx_leads_external_ref ON leads (external_ref) WHERE external_ref IS NOT NULL;
