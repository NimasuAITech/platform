import { pgSchema } from "drizzle-orm/pg-core";

// The vertical schema name is a build/generate-time parameter so the same
// platform + module table definitions can be emitted into any vertical's
// self-contained schema (learnity = platform+edu, newvertical = platform+newvertical, ...).
// Read via globalThis so this file needs no @types/node — it is compiled by many
// downstream consumers (registry, web, ...) that don't declare node types.
const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
export const VERTICAL_SCHEMA = env?.VERTICAL_SCHEMA ?? "learnity";
export const learnity = pgSchema(VERTICAL_SCHEMA);

