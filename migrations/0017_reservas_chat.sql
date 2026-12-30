-- Llamadas reservadas desde la web, huecos bloqueados a mano y uso del asistente del chat.

CREATE TABLE bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,                         -- YYYY-MM-DD, hora de España
  start_time TEXT NOT NULL,                   -- HH:MM
  end_time TEXT NOT NULL,                     -- HH:MM
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  company TEXT,
  topic TEXT,
  lang TEXT NOT NULL DEFAULT 'es',
  via TEXT NOT NULL DEFAULT 'web',            -- web | chat
  status TEXT NOT NULL DEFAULT 'confirmada',  -- confirmada | cancelada | hecha
  client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
  lead_id INTEGER REFERENCES leads(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  cancelled_at TEXT
);
-- Un mismo hueco no se puede reservar dos veces (aunque lleguen dos a la vez).
CREATE UNIQUE INDEX idx_bookings_slot ON bookings(date, start_time) WHERE status = 'confirmada';
CREATE INDEX idx_bookings_date ON bookings(date, status);

CREATE TABLE booking_blocks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,     -- YYYY-MM-DD
  start_time TEXT,        -- NULL = todo el día
  end_time TEXT,
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_booking_blocks_date ON booking_blocks(date);

-- Límite de uso del asistente: mensajes por visitante anónimo y día (sin guardar la conversación).
CREATE TABLE chat_usage (
  day TEXT NOT NULL,
  visitor TEXT NOT NULL,
  messages INTEGER NOT NULL DEFAULT 0,
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, visitor)
);
