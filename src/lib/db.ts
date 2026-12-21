import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

export type DbClient = NeonQueryFunction<false, false>;

const globalForDb = globalThis as typeof globalThis & {
  __rsiiNeonSql?: DbClient;
  __rsiiNeonUrl?: string;
};

/**
 * Ensures this module is never executed in client/browser code.
 */
function assertServerOnly() {
  if (typeof window !== "undefined") {
    throw new Error(
      "Database access is server-only and cannot be used in browser components."
    );
  }
}

/**
 * Checks whether the Neon DATABASE_URL environment variable is configured.
 * Allows builds and non-database pages to succeed before DB setup is complete.
 */
export function isDatabaseConfigured(): boolean {
  assertServerOnly();
  return Boolean(process.env.DATABASE_URL?.trim());
}

/**
 * Returns a cached Neon serverless SQL client using the server-only DATABASE_URL.
 * Supports parameterized tagged-template queries and atomic `sql.transaction(...)`.
 */
export function getDb(): DbClient {
  assertServerOnly();

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is not configured. Set it in .env.local (development) or Vercel Environment Variables (production)."
    );
  }

  if (!globalForDb.__rsiiNeonSql || globalForDb.__rsiiNeonUrl !== databaseUrl) {
    globalForDb.__rsiiNeonSql = neon(databaseUrl);
    globalForDb.__rsiiNeonUrl = databaseUrl;
  }

  return globalForDb.__rsiiNeonSql;
}

