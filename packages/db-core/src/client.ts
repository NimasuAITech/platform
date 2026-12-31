import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { sql } from "drizzle-orm";
import { env } from "@nimasu/config";

const globalForPg = globalThis as unknown as {
  __nimasuPgClient?: ReturnType<typeof postgres>;
};

// Reuse a single postgres pool across Next.js HMR reloads and server chunks
// so dev/serverless workers do not exhaust Postgres max_connections.
const client =
  globalForPg.__nimasuPgClient ??
  postgres(env.DATABASE_URL, {
    max: Number(process.env["PG_POOL_MAX"] ?? 5),
    idle_timeout: 20,
    max_lifetime: 60 * 30,
    connect_timeout: 10,
  });

globalForPg.__nimasuPgClient = client;

/**
 * Compose a tenant-aware drizzle client typed to the given schema. Each vertical
 * db package calls this with { ...platformSchema, ...verticalSchema } so the
 * relational query API (tx.query.<table>) is typed with that vertical's tables.
 */
export function createTenantDb<TSchema extends Record<string, unknown>>(schema: TSchema) {
  const db = drizzle(client, { schema });
  type DB = typeof db;

  async function withTenant<T>(tenantId: string, fn: (tx: DB) => Promise<T>): Promise<T> {
    return db.transaction(async (tx) => {
      await tx.execute(
        sql`SELECT set_config('app.current_tenant_id', ${tenantId}, true)`
      );
      return fn(tx as unknown as DB);
    });
  }

  // Alias for pages that batch multiple queries in one transaction.
  // Semantically identical to withTenant — callers pass a single callback
  // that runs all their queries on the same tx, paying only one transaction.
  const batchWithTenant = withTenant;

  return { db, withTenant, batchWithTenant };
}

export { client as pgClient };
