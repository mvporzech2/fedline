-- FedLine update: admin panel, suspensions, premium codes.
-- Optional: the app also creates these automatically.
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS suspended_at timestamptz;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS suspended_reason text;
CREATE TABLE IF NOT EXISTS premium_codes (
  code text PRIMARY KEY,
  note text,
  max_uses integer NOT NULL DEFAULT 1,
  uses integer NOT NULL DEFAULT 0,
  expires_at timestamptz,
  disabled boolean NOT NULL DEFAULT false,
  created_by text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS code_redemptions (
  code text NOT NULL REFERENCES premium_codes(code) ON DELETE CASCADE,
  user_id text NOT NULL,
  redeemed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (code, user_id)
);
CREATE TABLE IF NOT EXISTS admin_log (
  id serial PRIMARY KEY,
  admin_id text NOT NULL,
  action text NOT NULL,
  target text,
  details jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_log_created ON admin_log (created_at DESC);
