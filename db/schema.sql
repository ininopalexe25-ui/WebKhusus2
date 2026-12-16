-- Neon Serverless Postgres Schema for "A Little Note — for Nanda"
-- Safe to run multiple times (idempotent).

CREATE TABLE IF NOT EXISTS replies (
  id BIGSERIAL PRIMARY KEY,
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 1 AND 1200),
  site_mode VARCHAR(24) NOT NULL DEFAULT 'atelier',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_replies_created_at
  ON replies (created_at DESC);

CREATE TABLE IF NOT EXISTS interactions (
  id BIGSERIAL PRIMARY KEY,
  event_type VARCHAR(32) NOT NULL,
  detail VARCHAR(120),
  site_mode VARCHAR(24) NOT NULL DEFAULT 'atelier',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_interactions_created_at
  ON interactions (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_interactions_event_type
  ON interactions (event_type);
