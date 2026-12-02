import "server-only";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

/**
 * Database access.
 *
 * - Production / preview: PostgreSQL via DATABASE_URL (Neon, Supabase, Vercel Marketplace Postgres, RDS…).
 * - Local development without DATABASE_URL: an embedded PGlite (real Postgres compiled to WASM)
 *   stored in ./.data/pglite, migrated automatically. Never used on Vercel.
 *
 * When neither is available, `getDb()` returns null and features that need persistence
 * (accounts, order history, checkout) report that they're not configured instead of faking it.
 */

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const globalForDb = globalThis as unknown as { __hvDb?: Promise<Db | null> };

function canUseLocalPglite() {
  return !process.env.VERCEL && process.env.USE_LOCAL_DB !== "false";
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL) || canUseLocalPglite();
}

async function create(): Promise<Db | null> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const client = postgres(url, { max: process.env.VERCEL ? 1 : 5, prepare: false });
    return drizzle(client, { schema }) as unknown as Db;
  }
  if (canUseLocalPglite()) {
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    const dir = path.join(process.cwd(), ".data", "pglite");
    await mkdir(dir, { recursive: true });
    const client = new PGlite(dir);
    const db = drizzle(client, { schema });
    await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
    return db as unknown as Db;
  }
  return null;
}

export function getDb(): Promise<Db | null> {
  if (!globalForDb.__hvDb) {
    globalForDb.__hvDb = create().catch((err) => {
      console.error("[db] failed to initialise", err);
      globalForDb.__hvDb = undefined;
      return null;
    });
  }
  return globalForDb.__hvDb;
}

export { schema };
