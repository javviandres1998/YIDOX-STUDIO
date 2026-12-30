-- Informes de la calculadora (/calculadora): se guardan en "downloads" con
-- guide = 'calculadora'. Aquí van los números que puso la persona y el resultado (JSON).
ALTER TABLE downloads ADD COLUMN details TEXT;
