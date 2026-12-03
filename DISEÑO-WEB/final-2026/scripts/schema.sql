CREATE TABLE IF NOT EXISTS showtimes (
  id TEXT PRIMARY KEY,
  movie_id INTEGER NOT NULL,
  starts_at TEXT NOT NULL,
  auditorium TEXT NOT NULL DEFAULT 'Sala 1',
  seat_rows INTEGER NOT NULL DEFAULT 6,
  seats_per_row INTEGER NOT NULL DEFAULT 8
);

CREATE TABLE IF NOT EXISTS reservations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  showtime_id TEXT NOT NULL REFERENCES showtimes(id),
  seat_ids TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('held','confirmed','expired','cancelled')),
  expires_at TEXT,
  purchase_code TEXT UNIQUE,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS reservations_showtime_status
  ON reservations(showtime_id, status);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('alumno','admin')),
  created_at TEXT NOT NULL
);
