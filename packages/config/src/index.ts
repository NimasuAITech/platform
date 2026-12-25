import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    // ── Database ──────────────────────────────────────────────────────────
    DATABASE_URL: z.string().url(),
    DATABASE_DIRECT_URL: z.string().url().optional(),

    // ── Auth ──────────────────────────────────────────────────────────────
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.string().url(),

    // ── OAuth ─────────────────────────────────────────────────────────────
    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),
    GITHUB_CLIENT_ID: z.string().optional(),
    GITHUB_CLIENT_SECRET: z.string().optional(),

    // ── Redis (Upstash) ───────────────────────────────────────────────────
    UPSTASH_REDIS_REST_URL: z.string().url(),
    UPSTASH_REDIS_REST_TOKEN: z.string(),

    // ── Email (Resend) ────────────────────────────────────────────────────
    RESEND_API_KEY: z.string().startsWith("re_"),
    RESEND_FROM_EMAIL: z.string().email(),
    RESEND_FROM_NAME: z.string().default("Learnity"),

    // ── File Storage (Cloudflare R2) ──────────────────────────────────────
    R2_ACCOUNT_ID: z.string(),
    R2_ACCESS_KEY_ID: z.string(),
    R2_SECRET_ACCESS_KEY: z.string(),
    R2_BUCKET_NAME: z.string(),
    R2_PUBLIC_URL: z.string().url(),

    // ── Cloudflare Images ─────────────────────────────────────────────────
    CF_IMAGES_ACCOUNT_ID: z.string(),
    CF_IMAGES_API_TOKEN: z.string(),
    CF_IMAGES_DELIVERY_URL: z.string().url(),

    // ── Video (Mux) ───────────────────────────────────────────────────────
    MUX_TOKEN_ID: z.string(),
    MUX_TOKEN_SECRET: z.string(),
    MUX_WEBHOOK_SECRET: z.string(),

    // ── AI Gateway (LiteLLM) ──────────────────────────────────────────────
    LITELLM_BASE_URL: z.string().url(),
    LITELLM_API_KEY: z.string(),

    // ── Live Classes (100ms) ──────────────────────────────────────────────
    HMS_APP_ACCESS_KEY: z.string(),
    HMS_APP_SECRET: z.string(),
    HMS_TEMPLATE_ID: z.string(),
    HMS_WEBHOOK_SECRET: z.string().optional(),

    // ── Real-time (Ably) ──────────────────────────────────────────────────
    ABLY_API_KEY: z.string(),

    // ── Payments ──────────────────────────────────────────────────────────
    STRIPE_SECRET_KEY: z.string().startsWith("sk_"),
    STRIPE_WEBHOOK_SECRET: z.string().startsWith("whsec_"),
    RAZORPAY_KEY_ID: z.string().optional(),
    RAZORPAY_KEY_SECRET: z.string().optional(),
    PADDLE_API_KEY: z.string().optional(),
    PADDLE_WEBHOOK_SECRET: z.string().optional(),

    // ── Monitoring ────────────────────────────────────────────────────────
    SENTRY_DSN: z.string().url().optional(),
    AXIOM_TOKEN: z.string().optional(),
    AXIOM_DATASET: z.string().optional(),

    // ── Admin ─────────────────────────────────────────────────────────────
    ADMIN_SECRET: z.string().min(48).optional(),

    // ── App ───────────────────────────────────────────────────────────────
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    PLATFORM_DOMAIN: z.string().default("localhost:3000"),
    SUPER_ADMIN_EMAIL: z.string().email().optional(),
    DISABLE_REDIS: z
      .string()
      .optional()
      .transform((v) => v === "true"),
  },

  client: {
    // ── App (public) ──────────────────────────────────────────────────────
    NEXT_PUBLIC_APP_URL: z.string().url(),
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z
      .string()
      .startsWith("pk_"),
    NEXT_PUBLIC_ABLY_API_KEY: z.string(),
    NEXT_PUBLIC_SENTRY_DSN: z.string().url().optional(),
  },

  runtimeEnv: {
    DATABASE_URL: process.env["DATABASE_URL"],
    DATABASE_DIRECT_URL: process.env["DATABASE_DIRECT_URL"],
    BETTER_AUTH_SECRET: process.env["BETTER_AUTH_SECRET"],
    BETTER_AUTH_URL: process.env["BETTER_AUTH_URL"],
    GOOGLE_CLIENT_ID: process.env["GOOGLE_CLIENT_ID"],
    GOOGLE_CLIENT_SECRET: process.env["GOOGLE_CLIENT_SECRET"],
    GITHUB_CLIENT_ID: process.env["GITHUB_CLIENT_ID"],
    GITHUB_CLIENT_SECRET: process.env["GITHUB_CLIENT_SECRET"],
    UPSTASH_REDIS_REST_URL: process.env["UPSTASH_REDIS_REST_URL"],
    UPSTASH_REDIS_REST_TOKEN: process.env["UPSTASH_REDIS_REST_TOKEN"],
    RESEND_API_KEY: process.env["RESEND_API_KEY"],
    RESEND_FROM_EMAIL: process.env["RESEND_FROM_EMAIL"],
    RESEND_FROM_NAME: process.env["RESEND_FROM_NAME"],
    R2_ACCOUNT_ID: process.env["R2_ACCOUNT_ID"],
    R2_ACCESS_KEY_ID: process.env["R2_ACCESS_KEY_ID"],
    R2_SECRET_ACCESS_KEY: process.env["R2_SECRET_ACCESS_KEY"],
    R2_BUCKET_NAME: process.env["R2_BUCKET_NAME"],
    R2_PUBLIC_URL: process.env["R2_PUBLIC_URL"],
    CF_IMAGES_ACCOUNT_ID: process.env["CF_IMAGES_ACCOUNT_ID"],
    CF_IMAGES_API_TOKEN: process.env["CF_IMAGES_API_TOKEN"],
    CF_IMAGES_DELIVERY_URL: process.env["CF_IMAGES_DELIVERY_URL"],
    MUX_TOKEN_ID: process.env["MUX_TOKEN_ID"],
    MUX_TOKEN_SECRET: process.env["MUX_TOKEN_SECRET"],
    MUX_WEBHOOK_SECRET: process.env["MUX_WEBHOOK_SECRET"],
    LITELLM_BASE_URL: process.env["LITELLM_BASE_URL"],
    LITELLM_API_KEY: process.env["LITELLM_API_KEY"],
    HMS_APP_ACCESS_KEY: process.env["HMS_APP_ACCESS_KEY"],
    HMS_APP_SECRET: process.env["HMS_APP_SECRET"],
    HMS_TEMPLATE_ID: process.env["HMS_TEMPLATE_ID"],
    HMS_WEBHOOK_SECRET: process.env["HMS_WEBHOOK_SECRET"],
    ABLY_API_KEY: process.env["ABLY_API_KEY"],
    STRIPE_SECRET_KEY: process.env["STRIPE_SECRET_KEY"],
    STRIPE_WEBHOOK_SECRET: process.env["STRIPE_WEBHOOK_SECRET"],
    RAZORPAY_KEY_ID: process.env["RAZORPAY_KEY_ID"],
    RAZORPAY_KEY_SECRET: process.env["RAZORPAY_KEY_SECRET"],
    PADDLE_API_KEY: process.env["PADDLE_API_KEY"],
    PADDLE_WEBHOOK_SECRET: process.env["PADDLE_WEBHOOK_SECRET"],
    SENTRY_DSN: process.env["SENTRY_DSN"],
    AXIOM_TOKEN: process.env["AXIOM_TOKEN"],
    AXIOM_DATASET: process.env["AXIOM_DATASET"],
    NODE_ENV: process.env["NODE_ENV"],
    PLATFORM_DOMAIN: process.env["PLATFORM_DOMAIN"],
    SUPER_ADMIN_EMAIL: process.env["SUPER_ADMIN_EMAIL"],
    ADMIN_SECRET: process.env["ADMIN_SECRET"],
    DISABLE_REDIS: process.env["DISABLE_REDIS"],
    NEXT_PUBLIC_APP_URL: process.env["NEXT_PUBLIC_APP_URL"],
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:
      process.env["NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"],
    NEXT_PUBLIC_ABLY_API_KEY: process.env["NEXT_PUBLIC_ABLY_API_KEY"],
    NEXT_PUBLIC_SENTRY_DSN: process.env["NEXT_PUBLIC_SENTRY_DSN"],
  },

  skipValidation:
    !!process.env["SKIP_ENV_VALIDATION"] ||
    process.env["NODE_ENV"] === "test",

  emptyStringAsUndefined: true,
});

