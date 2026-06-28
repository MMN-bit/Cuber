
CREATE TABLE IF NOT EXISTS users (
  id          SERIAL PRIMARY KEY,
  email       TEXT UNIQUE NOT NULL CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  password_hash TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Tracks which algorithm keys a user has marked as learned
CREATE TABLE IF NOT EXISTS learned_algorithms (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  algorithm_key TEXT NOT NULL,
  learned_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, algorithm_key)
);
