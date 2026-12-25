import OpenAI from "openai";
import { withTenant, db } from "@nimasu/db-core";
import { aiUsageEvents, aiTenantConfigs } from "@nimasu/db-core";
import { eq } from "drizzle-orm";
import { env } from "@nimasu/config";
import { Redis } from "@upstash/redis";
import type { ModuleManifest } from "@nimasu/types";

const redis = new Redis({
  url: env.UPSTASH_REDIS_REST_URL,
  token: env.UPSTASH_REDIS_REST_TOKEN,
});

// LiteLLM is OpenAI-compatible. Constructed lazily so importing this module
// (e.g. to read the manifest) never requires AI credentials to be present.
let _litellm: OpenAI | null = null;
function litellmClient(): OpenAI {
  if (!_litellm) {
    _litellm = new OpenAI({
      baseURL: env.LITELLM_BASE_URL,
      apiKey: env.LITELLM_API_KEY,
    });
  }
  return _litellm;
}

export type AllowedModel =
  | "claude-3-5-haiku-20251001"
  | "claude-3-5-sonnet-20241022"
  | "gpt-4o-mini"
  | "gpt-4o"
  | "gemini-1.5-flash";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  content: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

const RATE_LIMIT_KEY = (tenantId: string, userId: string) =>
  `ai:ratelimit:${tenantId}:${userId}:${new Date().toISOString().slice(0, 7)}`; // YYYY-MM

async function enforceCapLimit(tenantId: string): Promise<void> {
  const config = await db.query.aiTenantConfigs.findFirst({
    where: eq(aiTenantConfigs.tenantId, tenantId),
  });

  if (!config?.monthlyCostCapUsd) return;

  const currentCost = parseFloat(String(config.currentMonthCostUsd));
  const cap = parseFloat(String(config.monthlyCostCapUsd));

  if (currentCost >= cap) {
    throw new Error(`Monthly AI cost cap of $${cap} reached for this organization`);
  }
}

async function recordUsage(
  tenantId: string,
  moduleId: string,
  model: string,
  usage: ChatResponse["usage"],
  costUsd: number
): Promise<void> {
  // Naive cost estimate: $0.001 per 1K tokens average
  await withTenant(tenantId, async (tx) => {
    await tx.insert(aiUsageEvents).values({
      tenantId,
      moduleId,
      model,
      promptTokens: usage.promptTokens,
      completionTokens: usage.completionTokens,
      costUsd: costUsd.toFixed(6),
    });
  });
}

export async function chat(
  tenantId: string,
  messages: ChatMessage[],
  options: {
    model: AllowedModel;
    moduleId: string;
    userId?: string;
    dailyUserLimit?: number;
  }
): Promise<ChatResponse> {
  // Rate limit per user if specified
  if (options.userId && options.dailyUserLimit) {
    const key = `ai:daily:${tenantId}:${options.userId}:${new Date().toISOString().slice(0, 10)}`;
    const count = await redis.incr(key);
    if (count === 1) await redis.expire(key, 86400);
    if (count > options.dailyUserLimit) {
      throw new Error(`Daily AI query limit of ${options.dailyUserLimit} reached`);
    }
  }

  await enforceCapLimit(tenantId);

  const response = await litellmClient().chat.completions.create({
    model: options.model,
    messages,
    ...(options.model.startsWith("claude") ? {} : {}),
  });

  const usage = {
    promptTokens: response.usage?.prompt_tokens ?? 0,
    completionTokens: response.usage?.completion_tokens ?? 0,
    totalTokens: response.usage?.total_tokens ?? 0,
  };

  // Rough cost estimate
  const costUsd = (usage.totalTokens / 1_000_000) * 0.50;

  await recordUsage(tenantId, options.moduleId, options.model, usage, costUsd);

  return {
    content: response.choices[0]?.message?.content ?? "",
    usage,
  };
}

export const aiGatewayManifest: ModuleManifest = {
  id: "ai-gateway",
  name: "AI Gateway",
  version: "1.0.0",
  category: "platform",
  adminTabs: [
    {
      id: "ai-gateway",
      label: "AI Gateway",
      href: "/admin/ai-gateway",
    },
  ],
  dbTables: ["ai_usage_events", "ai_tenant_configs"],
};

