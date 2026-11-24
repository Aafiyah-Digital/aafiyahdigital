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
  kind TEXT NOT NULL DEFAULT 'trainer',       -- 'trainer' | 'creator'
  audience TEXT,                              -- creators: where they post and roughly how many followers
  status TEXT NOT NULL DEFAULT 'active',      -- 'active' | 'pending' (creator awaiting approval) | 'paused' | 'rejected'
  payout TEXT,                                -- 'PayPal' | 'Wise'
  payout_contact TEXT,                        -- PayPal/Wise email; bank details are never stored
  terms_at INTEGER,                           -- when they accepted the partner terms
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
  balance_due INTEGER NOT NULL DEFAULT 0,  -- 1 = paid a 50% deposit; fee waits until the balance is paid
  balance_paid_at INTEGER,                 -- set from /partner-admin when the other 50% comes in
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

-- Client approval flow (api/src/clients.js creates this automatically on first use).
CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,               -- questionnaire id (also the R2 folder)
  ref TEXT, name TEXT, business TEXT, email TEXT, phone TEXT,
  plan TEXT,                         -- 'starter' | 'growth' | 'full-system'
  partner TEXT,                      -- partner slug from ?ref=, if any
  status TEXT NOT NULL DEFAULT 'building', -- building | review | approved | ready | live | closed
  preview_url TEXT, live_url TEXT,
  balance_link TEXT,                 -- Stripe Payment Link for the 50% balance
  nonce TEXT,                        -- approval link = HMAC(id + nonce); a new nonce revokes old links
  sent_at INTEGER, reminded INTEGER NOT NULL DEFAULT 0,
  approved_at INTEGER, paid_at INTEGER, paid_amount INTEGER, live_at INTEGER,
  changes INTEGER NOT NULL DEFAULT 0, last_change TEXT, last_change_at INTEGER,
  created_at INTEGER NOT NULL
);
