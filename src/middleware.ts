import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

const ADMIN_ONLY_PAGE_PREFIXES = ["/admin/users", "/admin/integrations"];
const ADMIN_ONLY_API_PREFIXES = ["/api/admin/users", "/api/admin/integrations"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow login page & auth endpoints
  if (pathname === "/admin/login" || pathname.startsWith("/api/auth/")) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (pathname === "/admin/login" && token) {
      const session = await verifySessionToken(token);
      if (session) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
    }
    return NextResponse.next();
  }

  const isAdminPage = pathname.startsWith("/admin");
  const isAdminApi = pathname.startsWith("/api/admin");

  if (!isAdminPage && !isAdminApi) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (!session) {
    if (isAdminApi) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Enforce ADMIN-only routes
  const requiresAdmin =
    ADMIN_ONLY_PAGE_PREFIXES.some((p) => pathname.startsWith(p)) ||
    ADMIN_ONLY_API_PREFIXES.some((p) => pathname.startsWith(p));

  if (requiresAdmin && session.role !== "ADMIN") {
    if (isAdminApi) {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }
    return NextResponse.redirect(new URL("/admin?denied=1", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
