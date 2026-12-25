import { NextResponse } from "next/server";
import { db } from "@nimasu/db-core";
import { getAllManifests } from "@nimasu/core-registry";
import { sql } from "drizzle-orm";

export async function GET() {
  const results = {
    database: { status: "unknown" as "ok" | "error", latencyMs: 0 },
    redis: { status: "unknown" as "ok" | "error" },
    modules: { count: 0 },
    env: {
      STRIPE_SECRET_KEY: !!process.env.STRIPE_SECRET_KEY,
      MUX_TOKEN_ID: !!process.env.MUX_TOKEN_ID,
      HMS_APP_ACCESS_KEY: !!process.env.HMS_APP_ACCESS_KEY,
      LITELLM_BASE_URL: !!process.env.LITELLM_BASE_URL,
      RESEND_API_KEY: !!process.env.RESEND_API_KEY,
      UPSTASH_REDIS_REST_URL: !!process.env.UPSTASH_REDIS_REST_URL,
    },
  };

  // DB ping
  const dbStart = Date.now();
  try {
    await db.execute(sql`SELECT 1`);
    results.database = { status: "ok", latencyMs: Date.now() - dbStart };
  } catch {
    results.database = { status: "error", latencyMs: Date.now() - dbStart };
  }

  // Redis ping
  try {
    const { Redis } = await import("@upstash/redis");
    const redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
    await redis.ping();
    results.redis = { status: "ok" };
  } catch {
    results.redis = { status: "error" };
  }

  // Module count
  try {
    results.modules.count = getAllManifests().length;
  } catch {
    results.modules.count = 0;
  }

  const allOk = results.database.status === "ok" && results.redis.status === "ok";
  return NextResponse.json(results, { status: allOk ? 200 : 503 });
}

