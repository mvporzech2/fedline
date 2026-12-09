import postgres from "postgres";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

type DB = PostgresJsDatabase<typeof schema>;
const g = globalThis as unknown as { __fedlineDb?: DB; __fedlineSql?: postgres.Sql; __fedlineSchema?: Promise<void> };

/**
 * Neon connection strings may contain options the `postgres` driver would forward to the
 * server as settings (e.g. `channel_binding=require` → "unrecognized configuration parameter").
 * Strip them; SSL is still enforced through `sslmode`.
 */
function cleanUrl(raw: string) {
  try {
    const u = new URL(raw);
    for (const k of ["channel_binding", "pgbouncer", "connect_timeout", "pool_timeout", "schema"]) u.searchParams.delete(k);
    return u.toString();
  } catch {
    return raw;
  }
}

function client() {
  if (!g.__fedlineSql) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    g.__fedlineSql = postgres(cleanUrl(url), { prepare: false, max: 3, idle_timeout: 20, connect_timeout: 15, onnotice: () => {} });
  }
  return g.__fedlineSql;
}

/** Lazily-created database client (so builds never need a live database). */
export function db(): DB {
  if (!g.__fedlineDb) g.__fedlineDb = drizzle(client(), { schema });
  return g.__fedlineDb;
}

/** Same statements as schema.sql. Every one is idempotent. */
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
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
  )`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS banner text`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS premium_since timestamptz`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS premium_payment_id text`,
  `CREATE TABLE IF NOT EXISTS profiles (
    id serial PRIMARY KEY,
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    slug text NOT NULL,
    settings jsonb NOT NULL DEFAULT '{}'::jsonb,
    granted_badges text[] NOT NULL DEFAULT '{}',
    view_count integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS profiles_slug_idx ON profiles (slug)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS profiles_user_idx ON profiles (user_id)`,
  `CREATE TABLE IF NOT EXISTS views (
    id serial PRIMARY KEY,
    profile_id integer NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    day date NOT NULL,
    visitor_hash text NOT NULL,
    country text,
    referrer text,
    device text,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS views_unique_visit ON views (profile_id, day, visitor_hash)`,
  `CREATE INDEX IF NOT EXISTS views_profile_day ON views (profile_id, day)`,
  `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS suspended_at timestamptz`,
  `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS suspended_reason text`,
  `CREATE TABLE IF NOT EXISTS premium_codes (
    code text PRIMARY KEY,
    note text,
    max_uses integer NOT NULL DEFAULT 1,
    uses integer NOT NULL DEFAULT 0,
    expires_at timestamptz,
    disabled boolean NOT NULL DEFAULT false,
    created_by text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS code_redemptions (
    code text NOT NULL REFERENCES premium_codes(code) ON DELETE CASCADE,
    user_id text NOT NULL,
    redeemed_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (code, user_id)
  )`,
  `CREATE TABLE IF NOT EXISTS admin_log (
    id serial PRIMARY KEY,
    admin_id text NOT NULL,
    action text NOT NULL,
    target text,
    details jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS admin_log_created ON admin_log (created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS crews (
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
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS crews_slug_idx ON crews (slug)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS crews_invite_idx ON crews (invite_code)`,
  `CREATE TABLE IF NOT EXISTS crew_members (
    crew_id integer NOT NULL REFERENCES crews(id) ON DELETE CASCADE,
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role text NOT NULL DEFAULT 'member',
    title text NOT NULL DEFAULT '',
    joined_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS crew_members_user_idx ON crew_members (user_id)`,
  `CREATE INDEX IF NOT EXISTS crew_members_crew_idx ON crew_members (crew_id)`,
  `CREATE TABLE IF NOT EXISTS crew_invites (
    crew_id integer NOT NULL REFERENCES crews(id) ON DELETE CASCADE,
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    invited_by text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (crew_id, user_id)
  )`,
  `CREATE INDEX IF NOT EXISTS crew_invites_user_idx ON crew_invites (user_id)`,
];

/**
 * Creates/updates the tables in the database the app is actually connected to.
 * First checks (read-only, no locks) whether anything is missing; DDL only runs when needed,
 * so normal cold starts never lock tables. Runs once per server instance.
 */
export function ensureSchema(): Promise<void> {
  if (!g.__fedlineSchema) {
    g.__fedlineSchema = (async () => {
      const sql = client();
      const [state] = await sql<{ tabs: number; cols: number; idx: number }[]>`
        select
          (select count(*)::int from information_schema.tables
            where table_schema = current_schema()
              and table_name in ('users','profiles','views','premium_codes','code_redemptions','admin_log','crews','crew_members','crew_invites')) as tabs,
          (select count(*)::int from information_schema.columns
            where table_schema = current_schema()
              and (table_name, column_name) in (('users','banner'),('users','premium_since'),('users','premium_payment_id'),
                                                ('profiles','suspended_at'),('profiles','suspended_reason'))) as cols,
          (select count(*)::int from pg_indexes
            where schemaname = current_schema()
              and indexname in ('profiles_slug_idx','profiles_user_idx','views_unique_visit','views_profile_day','admin_log_created',
                                'crews_slug_idx','crews_invite_idx','crew_members_user_idx','crew_members_crew_idx','crew_invites_user_idx')) as idx`;
      if (state && state.tabs === 9 && state.cols === 5 && state.idx === 10) return;
      console.log("[db] creating/updating tables", state);
      // never wait forever for a table lock
      await sql.begin(async (tx) => {
        await tx.unsafe("set local lock_timeout = '5s'");
        for (const stmt of SCHEMA) await tx.unsafe(stmt);
      });
    })().catch((e) => {
      g.__fedlineSchema = undefined; // retry next time
      throw e;
    });
  }
  return g.__fedlineSchema;
}

export * from "./schema";
