import { env } from "@nimasu/config";

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token) return false;
  return token === env.ADMIN_SECRET;
}

export function getAdminTokenFromCookie(cookieHeader: string | null): string | undefined {
  if (!cookieHeader) return undefined;
  const match = cookieHeader.match(/admin_token=([^;]+)/);
  return match?.[1];
}

