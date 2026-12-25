export * from "./client";
export * from "./migrate";
export * as platformSchema from "./schema";
// Also re-export platform table objects at the root so platform modules can do
// `import { tenants, auditLogs } from "@nimasu/db-core"` (drop-in for old @nimasu/db).
export * from "./schema";

// Platform-scoped ready-made instance for platform modules + apps/admin that
// only touch platform tables (branding, audit, tenants, payments, …). Vertical
// code composes its own typed client via createTenantDb({...platform, ...vertical}).
import { createTenantDb } from "./client";
import * as platform from "./schema";

export const platformDb = createTenantDb(platform);
export const db = platformDb.db;
export const withTenant = platformDb.withTenant;
export const batchWithTenant = platformDb.batchWithTenant;
export type Database = typeof db;


