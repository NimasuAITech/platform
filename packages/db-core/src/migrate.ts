import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate as drizzleMigrate } from "drizzle-orm/postgres-js/migrator";
import { sql } from "drizzle-orm";
import { env } from "@nimasu/config";

/**
 * Apply a vertical's migration folder. Each vertical db package calls this with
 * its own drizzle folder (e.g. ./drizzle or ./drizzle/quickito). The folder can
 * also be overridden via MIGRATIONS_DIR for tooling.
 */
export async function runMigrations(migrationsFolder?: string): Promise<void> {
  const client = postgres(env.DATABASE_DIRECT_URL ?? env.DATABASE_URL, { max: 1 });
  const db = drizzle(client);
  const folder = migrationsFolder ?? process.env.MIGRATIONS_DIR ?? "./drizzle";
  console.log(`Running migrations from ${folder}...`);
  await drizzleMigrate(db, { migrationsFolder: folder });
  console.log("Migrations complete.");
  await client.end();
}

/** Drop a vertical schema + reset public (destructive; local only). */
export async function resetSchema(schemaName: string): Promise<void> {
  const client = postgres(env.DATABASE_DIRECT_URL ?? env.DATABASE_URL, { max: 1 });
  const db = drizzle(client);
  console.log(`Resetting schema "${schemaName}"...`);
  await db.execute(sql.raw(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`));
  await db.execute(sql`DROP SCHEMA public CASCADE`);
  await db.execute(sql`CREATE SCHEMA public`);
  await db.execute(sql`GRANT ALL ON SCHEMA public TO public`);
  console.log("Reset complete. Run migrate to re-apply schema.");
  await client.end();
}

