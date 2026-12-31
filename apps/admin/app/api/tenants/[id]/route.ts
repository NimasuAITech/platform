import { NextRequest, NextResponse } from "next/server";
import { db, tenants, tenantModules, plans, subscriptions, brandingConfigs } from "@nimasu/db-core";
import { eq, and } from "drizzle-orm";
import { invalidateTenantCache } from "@nimasu/core-tenant";
import { verifyAdminToken, getAdminTokenFromCookie } from "../../../../lib/auth";
import { SUPPORTED_CURRENCIES } from "../../../../lib/currency";
import { listModulePricing, convertFromUsd } from "../../../../lib/billing";

const VALID_STATUSES = ["trial", "active", "suspended", "cancelled"] as const;

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = (await req.json()) as {
    status?: string;
    planId?: string | null;
    currency?: string;
    country?: string;
    activeModules?: string[];
    extendTrialDays?: number;
    primaryColor?: string;
    accentColor?: string;
  };

  const tenant = await db.query.tenants.findFirst({ where: eq(tenants.id, id) });
  if (!tenant) {
    return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
  }

  if (body.status && !VALID_STATUSES.includes(body.status as any)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  if (body.currency && !SUPPORTED_CURRENCIES[body.currency.toUpperCase()]) {
    return NextResponse.json({ error: "Unsupported currency" }, { status: 400 });
  }

  const currentMeta = (tenant.metadata ?? {}) as Record<string, unknown>;
  const updatedMeta = {
    ...currentMeta,
    ...(body.currency ? { currency: body.currency.toUpperCase() } : {}),
    ...(body.country ? { country: body.country.toUpperCase() } : {}),
  };

  const nextStatus = body.status ?? tenant.status;
  const nextCurrency = (body.currency ?? (currentMeta.currency as string | undefined) ?? "INR").toUpperCase();
  const nextTrialEndsAt =
    typeof body.extendTrialDays === "number" && body.extendTrialDays > 0
      ? new Date(Date.now() + body.extendTrialDays * 86_400_000)
      : tenant.trialEndsAt;

  let resolvedPlanId = body.planId !== undefined ? body.planId : tenant.planId;
  if (!resolvedPlanId) {
    const defaultPlan = await db.query.plans.findFirst();
    resolvedPlanId = defaultPlan?.id ?? null;
  }

  const updates: Record<string, unknown> = {
    metadata: updatedMeta,
    updatedAt: new Date(),
  };
  if (body.status) updates.status = body.status;
  if (resolvedPlanId !== tenant.planId) updates.planId = resolvedPlanId;
  if (typeof body.extendTrialDays === "number" && body.extendTrialDays > 0) {
    updates.trialEndsAt = nextTrialEndsAt;
  }

  await db.update(tenants).set(updates).where(eq(tenants.id, id));

  const pricingList = await listModulePricing();
  const pricingMap = new Map(pricingList.map((p) => [p.moduleId, p]));

  if (Array.isArray(body.activeModules)) {
    const existing = await db.select().from(tenantModules).where(eq(tenantModules.tenantId, id));
    const desired = new Set(body.activeModules);
    for (const row of existing) {
      const modStatus = desired.has(row.moduleId) ? "active" : "disabled";
      const p = pricingMap.get(row.moduleId);
      const priceUsd = p?.priceMonthlyUsd ?? 0;
      const override = p?.currencyOverrides?.[nextCurrency];
      const priceLocal = typeof override === "number" ? override : convertFromUsd(priceUsd, nextCurrency);
      const nextConfig = {
        ...((row.config ?? {}) as Record<string, unknown>),
        priceMonthlyUsd: priceUsd,
        priceMonthlyLocal: priceLocal,
        currency: nextCurrency,
        updatedAt: new Date().toISOString(),
      };
      await db
        .update(tenantModules)
        .set({ status: modStatus, config: nextConfig })
        .where(and(eq(tenantModules.tenantId, id), eq(tenantModules.moduleId, row.moduleId)));
    }
    const existingIds = new Set(existing.map((e) => e.moduleId));
    const toInsert = body.activeModules.filter((m) => !existingIds.has(m));
    if (toInsert.length > 0) {
      await db
        .insert(tenantModules)
        .values(
          toInsert.map((moduleId) => {
            const p = pricingMap.get(moduleId);
            const priceUsd = p?.priceMonthlyUsd ?? 0;
            const override = p?.currencyOverrides?.[nextCurrency];
            const priceLocal = typeof override === "number" ? override : convertFromUsd(priceUsd, nextCurrency);
            return {
              tenantId: id,
              moduleId,
              status: "active" as const,
              config: {
                priceMonthlyUsd: priceUsd,
                priceMonthlyLocal: priceLocal,
                currency: nextCurrency,
                subscribedAt: new Date().toISOString(),
              },
            };
          })
        )
        .onConflictDoNothing();
    }
  }

  // Persist / sync subscription record in `subscriptions` table
  if (resolvedPlanId) {
    const subStatus =
      nextStatus === "trial"
        ? "trialing"
        : nextStatus === "active"
        ? "active"
        : nextStatus === "cancelled"
        ? "canceled"
        : "past_due";
    const periodStart = new Date();
    const periodEnd =
      nextStatus === "trial" && nextTrialEndsAt
        ? new Date(nextTrialEndsAt)
        : new Date(Date.now() + 30 * 86_400_000);
    const provider = nextCurrency === "INR" ? "razorpay" : "stripe";
    const providerSubId = `sub_${id}`;

    const existingSub = await db.query.subscriptions.findFirst({
      where: eq(subscriptions.tenantId, id),
    });
    if (existingSub) {
      await db
        .update(subscriptions)
        .set({
          planId: resolvedPlanId,
          provider,
          status: subStatus,
          currentPeriodStart: periodStart,
          currentPeriodEnd: periodEnd,
          canceledAt: nextStatus === "cancelled" ? new Date() : null,
        })
        .where(eq(subscriptions.id, existingSub.id));
    } else {
      await db.insert(subscriptions).values({
        tenantId: id,
        planId: resolvedPlanId,
        provider,
        providerSubscriptionId: providerSubId,
        status: subStatus,
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
      });
    }
  }

  if (body.primaryColor || body.accentColor) {
    const existingBrand = await db.query.brandingConfigs.findFirst({
      where: eq(brandingConfigs.tenantId, id),
    });
    if (existingBrand) {
      await db
        .update(brandingConfigs)
        .set({
          ...(body.primaryColor ? { primaryColor: body.primaryColor } : {}),
          ...(body.accentColor ? { accentColor: body.accentColor } : {}),
          updatedAt: new Date(),
        })
        .where(eq(brandingConfigs.tenantId, id));
    } else {
      await db.insert(brandingConfigs).values({
        tenantId: id,
        primaryColor: body.primaryColor ?? "#08775b",
        accentColor: body.accentColor ?? "#0ca77d",
        fontFamily: "Manrope",
      });
    }
  }

  await invalidateTenantCache(tenant.id, tenant.slug).catch(() => {});

  return NextResponse.json({ data: { id, status: body.status ?? tenant.status, metadata: updatedMeta } });
}
