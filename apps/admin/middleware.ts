import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login", "/learnity-marketing", "/quickito-marketing", "/api/auth/login"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths and their sub-routes
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Allow API routes called from learnity-marketing (tenant creation)
  if (pathname === "/api/tenants" && request.method === "POST") {
    return NextResponse.next();
  }

  // Allow health check
  if (pathname === "/api/health") {
    return NextResponse.next();
  }

  const token = request.cookies.get("admin_token")?.value;
  const adminSecret = process.env.ADMIN_SECRET;

  if (!token || !adminSecret || token !== adminSecret) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

