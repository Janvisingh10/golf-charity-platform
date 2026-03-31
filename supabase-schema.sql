-- ============================================================
-- GolfGive – Supabase PostgreSQL Schema
-- Run this entire script in the Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── USERS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name                    TEXT NOT NULL,
  email                   TEXT UNIQUE NOT NULL,
  password                TEXT NOT NULL,
  role                    TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  selected_charity_id     UUID,
  contribution_percentage INTEGER DEFAULT 10 CHECK (contribution_percentage BETWEEN 1 AND 100),
  created_at              TIMESTAMPTZ DEFAULT NOW()
);

-- ─── SUBSCRIPTIONS ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subscriptions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan        TEXT NOT NULL CHECK (plan IN ('monthly', 'yearly')),
  status      TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired')),
  start_date  TIMESTAMPTZ NOT NULL,
  end_date    TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── SCORES ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS scores (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score      INTEGER NOT NULL CHECK (score BETWEEN 1 AND 45),
  date       DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── CHARITIES ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS charities (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  description TEXT,
  image_url   TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Add FK from users to charities
ALTER TABLE users
  ADD CONSTRAINT fk_selected_charity
  FOREIGN KEY (selected_charity_id) REFERENCES charities(id)
  ON DELETE SET NULL;

-- ─── DRAWS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS draws (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  numbers     INTEGER[] NOT NULL,
  draw_date   TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── WINNERS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS winners (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  draw_id        UUID NOT NULL REFERENCES draws(id) ON DELETE CASCADE,
  match_count    INTEGER NOT NULL CHECK (match_count BETWEEN 3 AND 5),
  proof_image    TEXT,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'approved', 'rejected', 'paid')),
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ─── INDEXES ─────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status  ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_scores_user_id        ON scores(user_id);
CREATE INDEX IF NOT EXISTS idx_scores_date           ON scores(date DESC);
CREATE INDEX IF NOT EXISTS idx_winners_user_id       ON winners(user_id);
CREATE INDEX IF NOT EXISTS idx_winners_draw_id       ON winners(draw_id);
CREATE INDEX IF NOT EXISTS idx_winners_status        ON winners(payment_status);

-- ─── SEED DATA ───────────────────────────────────────────────
-- Default charities
INSERT INTO charities (name, description, image_url) VALUES
  ('Red Cross', 'Providing emergency assistance, disaster relief and education.', 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Flag_of_the_Red_Cross.svg/320px-Flag_of_the_Red_Cross.svg.png'),
  ('Cancer Research UK', 'Leading cancer research to help beat cancer sooner.', 'https://www.cancerresearchuk.org/sites/default/files/cr_uk_logo.png'),
  ('Macmillan Cancer Support', 'Professional medical support for people living with cancer.', NULL),
  ('RSPCA', 'The leading animal welfare charity in England and Wales.', NULL),
  ('Save the Children', 'Giving children a healthy start in life and protection.', NULL),
  ('Oxfam', 'Working to end the injustice of poverty worldwide.', NULL)
ON CONFLICT DO NOTHING;

-- ─── ADMIN USER (password: admin123) ─────────────────────────
-- bcrypt hash of "admin123" (12 rounds)
INSERT INTO users (name, email, password, role) VALUES
  ('Admin User', 'admin@golfgive.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3NHGbRTkuy', 'admin')
ON CONFLICT (email) DO NOTHING;

-- ─── ROW LEVEL SECURITY (optional but recommended) ───────────
-- Disable RLS for service role (our backend uses service key)
-- Enable if you want user-level policies
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
