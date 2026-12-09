-- Run this once in your Postgres console (Neon / Vercel Postgres) if you don't use `npm run db:push`.
CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY,
  username text NOT NULL,
  global_name text,
  avatar text,
  locale text,
  banner text,
  premium_since timestamptz,
  premium_payment_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS profiles (
  id serial PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  slug text NOT NULL,
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  granted_badges text[] NOT NULL DEFAULT '{}',
  view_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS profiles_slug_idx ON profiles (slug);
CREATE UNIQUE INDEX IF NOT EXISTS profiles_user_idx ON profiles (user_id);

CREATE TABLE IF NOT EXISTS views (
  id serial PRIMARY KEY,
  profile_id integer NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  day date NOT NULL,
  visitor_hash text NOT NULL,
  country text,
  referrer text,
  device text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS views_unique_visit ON views (profile_id, day, visitor_hash);
CREATE INDEX IF NOT EXISTS views_profile_day ON views (profile_id, day);

-- Upgrade from the first version (safe to run more than once):
ALTER TABLE users ADD COLUMN IF NOT EXISTS banner text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS premium_since timestamptz;
ALTER TABLE users ADD COLUMN IF NOT EXISTS premium_payment_id text;

-- Admin panel & premium codes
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
CREATE TABLE IF NOT EXISTS crews (
  id serial PRIMARY KEY,
  slug text NOT NULL,
  name text NOT NULL,
  tag text NOT NULL,
  description text NOT NULL DEFAULT '',
  logo_url text,
  banner_url text,
  color text NOT NULL DEFAULT '#ff2340',
  discord_invite text NOT NULL DEFAULT '',
  owner_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  invite_code text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS crews_slug_idx ON crews (slug);
CREATE UNIQUE INDEX IF NOT EXISTS crews_invite_idx ON crews (invite_code);
CREATE TABLE IF NOT EXISTS crew_members (
  crew_id integer NOT NULL REFERENCES crews(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member',
  title text NOT NULL DEFAULT '',
  joined_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS crew_members_user_idx ON crew_members (user_id);
CREATE INDEX IF NOT EXISTS crew_members_crew_idx ON crew_members (crew_id);
CREATE TABLE IF NOT EXISTS crew_invites (
  crew_id integer NOT NULL REFERENCES crews(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  invited_by text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (crew_id, user_id)
);
CREATE INDEX IF NOT EXISTS crew_invites_user_idx ON crew_invites (user_id);
