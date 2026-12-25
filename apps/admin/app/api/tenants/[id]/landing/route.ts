import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, getAdminTokenFromCookie } from "../../../../../lib/auth";
import { updateLandingConfig } from "@nimasu/platform-landing-page";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  await updateLandingConfig(id, {
    headline: (body.headline as string) || null,
    tagline: (body.tagline as string) || null,
    bodyText: (body.bodyText as string) || null,
    ctaLabel: (body.ctaLabel as string) || null,
    ctaHref: (body.ctaHref as string) || null,
    published: body.published === true,
  });

  return NextResponse.json({ ok: true });
}

