-- FedLine 1.4: crews (ekipy). The app also creates these automatically on start.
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
