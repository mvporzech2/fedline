import postgres from "postgres";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

type DB = PostgresJsDatabase<typeof schema>;
const g = globalThis as unknown as { __fedlineDb?: DB };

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

/** Lazily-created database client (so builds never need a live database). */
export function db(): DB {
  if (!g.__fedlineDb) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    const client = postgres(cleanUrl(url), { prepare: false, max: 3, idle_timeout: 20, connect_timeout: 15 });
    g.__fedlineDb = drizzle(client, { schema });
  }
  return g.__fedlineDb;
}

export * from "./schema";
