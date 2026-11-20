-- Partner programme tables (D1). Run once:
--   npx wrangler d1 execute aafiyah-partners --remote --file=schema.sql
CREATE TABLE IF NOT EXISTS partners (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  org TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  type TEXT, students TEXT, site TEXT,
  option TEXT NOT NULL DEFAULT 'commission',  -- 'commission' | 'students'
  status TEXT NOT NULL DEFAULT 'active',      -- 'active' | 'paused'
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS clicks (
  slug TEXT NOT NULL,
  day TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (slug, day)
);
CREATE TABLE IF NOT EXISTS referrals (
  id TEXT PRIMARY KEY,               -- Stripe checkout session id
  slug TEXT NOT NULL,
  plan TEXT NOT NULL,
  amount INTEGER NOT NULL,           -- pence
  fee INTEGER NOT NULL,              -- pence
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'paid' | 'void' ('ready' is computed)
  customer TEXT, customer_email TEXT,
  created_at INTEGER NOT NULL,
  paid_at INTEGER
);
CREATE INDEX IF NOT EXISTS referrals_slug ON referrals (slug, created_at);
CREATE TABLE IF NOT EXISTS tokens (
  hash TEXT PRIMARY KEY,             -- sha256 of the token; raw tokens are never stored
  partner_id TEXT NOT NULL,
  kind TEXT NOT NULL,                -- 'link' (30 min, one use) | 'session' (30 days)
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS tokens_partner ON tokens (partner_id, kind, created_at);
