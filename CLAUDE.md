# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies
pnpm install

# Development
pnpm dev                    # alias for dev:learnity (skeleton synced to learnity, :3000)
pnpm dev:learnity           # sync learnity into apps/web skeleton, then web dev on :3000
pnpm dev:quickito           # sync quickito into apps/web skeleton, then web dev on :3000
pnpm dev:admin              # apps/admin on localhost:3001 (operator portal)
# NOTE: apps/web is a vertical-agnostic skeleton. dev:<vertical> runs
# `scripts/vertical.mjs sync <id>` first (copies that vertical's routes + shim into
# apps/web), then starts the web dev server with VERTICAL_SCHEMA set. Switching
# verticals requires re-running dev:<other> and clearing apps/web/.next.

# Database
pnpm db:generate            # generate Drizzle migrations
pnpm db:migrate             # run migrations against DATABASE_DIRECT_URL
pnpm db:seed                # seed feature flags, plans, module registry
pnpm db:reset               # drop and recreate schema (destructive!)
pnpm db:studio              # open Drizzle Studio

# Build
pnpm build                  # build apps/web + apps/admin
pnpm typecheck              # run tsc --noEmit across all packages
pnpm lint                   # run ESLint

# Verticals (build/run scoping from <id>.vertical.json)
pnpm vertical:build learnity      # build only that vertical's packages
pnpm vertical:dev learnity        # dev only that vertical's packages
pnpm vertical:typecheck learnity  # typecheck only that vertical's packages
pnpm vertical:migrate learnity    # migrate with VERTICAL_SCHEMA from config
pnpm vertical:deploy learnity     # build scoped packages + run migrations

# Tests
pnpm test                   # Vitest (unit + integration)
pnpm test:e2e               # Playwright E2E
```

## Two Apps, One Platform

**`apps/web`** (`localhost:3000`) — a **vertical-agnostic skeleton host** for the tenant-facing product. Serves `{tenant}.platform.com`. Auth via Better Auth (per-user sessions). Every DB query must use `withTenant()`. It owns only cross-cutting concerns (tenant resolution, auth, dashboard shell, branding, platform settings, sign-in) — **no vertical pages/routes of its own**. The active vertical's routes + UI + module shim are synced in from `verticals/<id>/` at build/dev time (see "Skeleton Host" below). One running process serves one vertical (selected by `VERTICAL_SCHEMA`).

**`apps/admin`** (`localhost:3001`) — the platform operator portal. Serves `admin.platform.com`. Auth via `ADMIN_SECRET` cookie (`admin_token`). Uses `db` directly (no `withTenant()`) because it intentionally reads and mutates across all tenants. This is what you (the platform operator) use to:

- Provision new tenants (3-step wizard)
- Install/uninstall modules per tenant
- Override feature flags per tenant
- Edit tenant branding (colors, logo, custom CSS)
- Monitor platform health (DB ping, Redis ping, env var checklist)

**`/learnity-marketing`** — lives inside `apps/admin` but is publicly accessible (no auth). Education landing page + self-service trial signup form that provisions a tenant via `POST /api/tenants`.

## Architecture

**Multi-tenant SaaS** — one named Postgres schema per vertical (education = `learnity`), Row-Level Security enforced via `withTenant()`:

```typescript
// packages/db-core/src/client.ts — createTenantDb(schema) returns { db, withTenant }
// ALWAYS use withTenant for any query that touches tenant data
await withTenant(tenantId, async (tx) => { ... });
```

RLS policy on every data table filters by `current_setting('app.current_tenant_id', true)::uuid`. The ESLint rule `no-restricted-imports` prevents importing `db` directly (must go through `withTenant`) in `apps/web`. **Exception**: `apps/admin` is deliberately excluded from this rule — it queries across all tenants.

**Tenant resolution** — `apps/web/middleware.ts` runs at the Edge on every request. Resolves tenant from subdomain (`tenant.platform.com`) or `X-Tenant-Domain` header (custom domains). Writes `x-tenant-id`, `x-tenant-slug`, `x-tenant-status`, `x-tenant-modules` headers. Cache-backed via Upstash Redis (5-10 min TTL).

**Admin auth** — `apps/admin/middleware.ts` checks `admin_token` cookie against `ADMIN_SECRET` env var on every protected request. Public paths: `/login`, `/learnity-marketing`. The cookie is set as httpOnly + SameSite=lax, expires after 8h.

**Module system** — every feature is a `ModuleManifest` (`packages/types/src/index.ts`). Registration at app startup via `apps/web/instrumentation.ts` → `apps/web/lib/register-modules.ts`. Per-tenant install state in `tenant_modules` table. Dashboard sidebar assembled from active modules' `navItems`.

**Vertical system** — a vertical is a self-contained unit: one Postgres schema bundling a copy of the platform base tables + that vertical's module tables, plus the set of workspace packages that build/deploy together. The root `<id>.vertical.json` file (e.g. `learnity.vertical.json`, validated by `tooling/vertical-config/schema.json`, typed as `VerticalConfig` in `@nimasu/types`) is the source of truth for build/run scoping: `dbSchema`, `dbPackage`, `packages`, `schemaFiles`, `featureFlags`, `moduleIds`, `routesDir`, `shimFile`, `dbShimFile`. The schema name is a build/generate-time parameter — `packages/db-core/src/schema/_schema.ts` reads `VERTICAL_SCHEMA` (default `learnity`) so the same table definitions can emit into any vertical's schema. `scripts/vertical.mjs` (run via `pnpm vertical:build|dev|typecheck|migrate|deploy <id>`) reads the config, builds shared packages first, scopes `pnpm --filter` to that vertical's packages, threads `VERTICAL_SCHEMA` into every child, and runs the skeleton sync. Each vertical has its **own db package** (`@nimasu/edu-db`, `@nimasu/qk-db`) with its own Drizzle migration folder + `drizzle.config.ts` + `seed.ts`. To add a vertical, see `docs/architecture/platform/10-adding-a-vertical.md`.

**Build & packaging** — shared/platform packages are **pre-built with tsup** to `dist/` (ESM `.js` + `.d.mts`, `"type":"module"`, `default` export condition for tsx); `@nimasu/ui` stays source-transpiled (client components). The DB is split: **`@nimasu/db-core`** (platform schema + `createTenantDb(schema)` client factory + `withTenant` + migrate/reset) and per-vertical **`@nimasu/edu-db`/`@nimasu/qk-db`** (own schema, composing the typed client from `{...platform, ...vertical}`). Import rules: vertical code → own db package; skeleton `apps/web` → generated `@/lib/active-db`; platform + admin → `@nimasu/db-core`. `pnpm build:shared` builds all pre-built packages (dep-ordered, decoupled/cacheable); `pnpm vertical:build <id>` runs build:shared → sync → app build. See `docs/architecture/platform/12-build-and-packaging.md`.

**Skeleton Host** — `apps/web` is a vertical-agnostic skeleton; verticals own their app. `scripts/vertical.mjs sync <id>` (run automatically before build/dev/typecheck) copies the active vertical's `verticals/<id>/routes/dashboard/**` → `apps/web/app/(dashboard)/dashboard/**`, `verticals/<id>/routes/api/**` → `apps/web/app/api/**`, and `verticals/<id>/active-vertical.ts` → `apps/web/lib/active-vertical.ts`. The skeleton's `register-modules.ts`/`session.ts`/`settings/layout.tsx` import only `@/lib/active-vertical` (never a vertical package), so a build contains **zero** other-vertical code. Route stubs are thin (fetch via `@/lib`, delegate to `@nimasu/<pkg>/ui`). Generated files are git-ignored + marker-tagged; `active-vertical.ts` keeps a committed learnity default. See `docs/architecture/platform/11-skeleton-and-verticals.md`.

**Theme system** — `packages/ui` exports `ThemeProvider` and `ThemeToggle`. Both `apps/web` and `apps/admin` root layouts read the `theme` cookie server-side (`cookies()` from `next/headers`) and pass `defaultTheme` to `ThemeProvider`. Toggling writes `document.cookie = "theme=dark"` — persists across reloads with no flash.

**Per-tenant branding** — `apps/web/components/BrandingStyle.tsx` (server component) fetches `getBranding(tenantId)` at request time and injects `<style>` with CSS variable overrides (hex→HSL conversion for `--primary`, etc.) before any JS runs.

**Monorepo layout:**

- `apps/web` — Next.js 14 App Router **skeleton host** (vertical-agnostic shell; active vertical's routes/UI/shim synced in from `verticals/<id>/`)
- `apps/admin` — Next.js 14 app for platform operators; deployed separately; contains `/learnity-marketing` + `/quickito-marketing` public SPAs
- `packages/db-core` — pre-built (tsup): platform schema + `createTenantDb` client factory + `withTenant` + migrate/reset. Vertical DB lives in per-vertical `@nimasu/edu-db` / `@nimasu/qk-db` packages (`verticals/<id>/db`)
- `packages/ui` — shared Radix UI component library (Button, Card, Badge, Dialog, Command palette, Sonner toasts, ThemeProvider, ThemeToggle, `DocumentPdfButton` + document renderer)
- `packages/auth`, `packages/config`, `packages/types` — shared infra
- `platform/` — installable platform modules (`branding`, `audit`, `feature-flags`, `file-service`, `payments`, `ai-gateway`, `notifications`)
- `platform/_core/` — non-installable core (`registry`, `tenant`, `rbac`)
- `verticals/learnity/` — 7 Education modules (`edu-people`, `edu-courses`, `edu-assignments`, `edu-assessments`, `edu-live`, `edu-messaging`, `edu-reports`) + `edu-shared` (permissions); owns `routes/`, `ui/`, `active-vertical.ts`. Learnity also owns its own `apps/mobile` (Expo 51 / React Native) and `packages/api-client` (typed React Query hooks: `useCourses`, `useAssignments`, `useChannels`, …).
- `verticals/quickito/` — Manufacturing vertical: `qk-shared` (permissions + ui) + `qk-enquiry` (Enquiry & Quotation, more modules per phase); owns `routes/`, `active-vertical.ts`

**Key invariants:**

1. Never use `db` outside `withTenant()` for tenant data in `apps/web` (enforced by lint)
2. `apps/admin` may use `db` directly — this is intentional and expected
3. The `can(user, action)` function in `verticals/learnity/edu-shared/src/permissions.ts` is the single source of truth for edu permissions — never define permissions in individual modules
4. AI calls must always go through `platform/ai-gateway` (never call LLM APIs directly) — this enforces cost caps
5. File uploads must go through `platform/file-service` — enforces storage quotas

**Auth** — Better Auth with organization plugin. Sessions in Postgres (instant revocation on suspension). Better Auth handler: `apps/web/app/api/auth/[...all]/route.ts`.

**Environment** — All vars validated at startup by `packages/config/src/index.ts` (t3-env). See `docs/engineering/01-local-development.md` for full `.env.local` setup for both apps.

