import postgres from "postgres";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

type DB = PostgresJsDatabase<typeof schema>;
const g = globalThis as unknown as { __fedlineDb?: DB };

/** Lazily-created database client (so builds never need a live database). */
export function db(): DB {
  if (!g.__fedlineDb) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    const client = postgres(url, { prepare: false, max: 3, idle_timeout: 20 });
    g.__fedlineDb = drizzle(client, { schema });
  }
  return g.__fedlineDb;
}

export * from "./schema";
