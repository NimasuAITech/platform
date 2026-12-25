import { getAllManifests } from "@nimasu/core-registry";
import { db } from "@nimasu/db-core";
import { sql } from "drizzle-orm";
import { Database, Zap, Package, Key, CheckCircle2, XCircle, Server } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Settings" };

async function getHealthData() {
  let dbStatus: "ok" | "error" = "error";
  let dbLatency = 0;

  const dbStart = Date.now();
  try {
    await db.execute(sql`SELECT 1`);
    dbStatus = "ok";
    dbLatency = Date.now() - dbStart;
  } catch {
    dbLatency = Date.now() - dbStart;
  }

  let redisStatus: "ok" | "error" = "error";
  try {
    const { Redis } = await import("@upstash/redis");
    const redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
    await redis.ping();
    redisStatus = "ok";
  } catch {
    // Redis not configured or unreachable
  }

  const moduleCount = getAllManifests().length;

  const envVars: Array<{ name: string; present: boolean; description: string }> = [
    { name: "DATABASE_URL", present: !!process.env.DATABASE_URL, description: "Neon serverless Postgres" },
    { name: "DATABASE_DIRECT_URL", present: !!process.env.DATABASE_DIRECT_URL, description: "Direct connection for migrations" },
    { name: "UPSTASH_REDIS_REST_URL", present: !!process.env.UPSTASH_REDIS_REST_URL, description: "Redis for tenant + branding cache" },
    { name: "UPSTASH_REDIS_REST_TOKEN", present: !!process.env.UPSTASH_REDIS_REST_TOKEN, description: "Redis auth token" },
    { name: "ADMIN_SECRET", present: !!process.env.ADMIN_SECRET, description: "Admin portal shared secret" },
    { name: "STRIPE_SECRET_KEY", present: !!process.env.STRIPE_SECRET_KEY, description: "Stripe payments" },
    { name: "MUX_TOKEN_ID", present: !!process.env.MUX_TOKEN_ID, description: "Mux video streaming" },
    { name: "HMS_APP_ACCESS_KEY", present: !!process.env.HMS_APP_ACCESS_KEY, description: "100ms live classes" },
    { name: "LITELLM_BASE_URL", present: !!process.env.LITELLM_BASE_URL, description: "AI gateway (LiteLLM)" },
    { name: "RESEND_API_KEY", present: !!process.env.RESEND_API_KEY, description: "Transactional email" },
  ];

  return { dbStatus, dbLatency, redisStatus, moduleCount, envVars };
}

export default async function SettingsPage() {
  const { dbStatus, dbLatency, redisStatus, moduleCount, envVars } = await getHealthData();

  const allEnvPresent = envVars.filter((e) => e.present).length;

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Platform Settings</h1>
        <p className="text-muted-foreground mt-1">Infrastructure health and environment configuration</p>
      </div>

      {/* System health */}
      <div className="rounded-xl border border-border/50 bg-card mb-6">
        <div className="px-5 py-4 border-b border-border/50 flex items-center gap-2">
          <Server className="h-4 w-4 text-muted-foreground" />
          <h2 className="font-semibold text-foreground">System health</h2>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Database className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-foreground">Database (Neon)</p>
                {dbStatus === "ok" && (
                  <p className="text-xs text-muted-foreground">{dbLatency}ms latency</p>
                )}
              </div>
            </div>
            {dbStatus === "ok" ? (
              <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Connected
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-xs font-medium text-destructive">
                <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                Error
              </span>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Zap className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm text-foreground">Redis (Upstash)</p>
            </div>
            {redisStatus === "ok" ? (
              <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Connected
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-xs font-medium text-amber-600">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                Not configured
              </span>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Package className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm text-foreground">Module registry</p>
            </div>
            <span className="text-xs font-semibold text-foreground">{moduleCount} registered</span>
          </div>
        </div>
      </div>

      {/* Environment variables */}
      <div className="rounded-xl border border-border/50 bg-card">
        <div className="px-5 py-4 border-b border-border/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Key className="h-4 w-4 text-muted-foreground" />
            <h2 className="font-semibold text-foreground">Environment variables</h2>
          </div>
          <span className="text-xs text-muted-foreground">
            {allEnvPresent}/{envVars.length} present
          </span>
        </div>
        <div className="divide-y divide-border/50">
          {envVars.map(({ name, present, description }) => (
            <div key={name} className="flex items-center justify-between px-5 py-3">
              <div>
                <p className="text-xs font-mono font-medium text-foreground">{name}</p>
                <p className="text-xs text-muted-foreground">{description}</p>
              </div>
              {present ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 text-muted-foreground/40 shrink-0" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

