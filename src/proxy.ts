import { verifyAdminSessionToken } from "@/lib/admin-session";
import { AUTH_CONFIG, ROUTES } from "@/lib/constants";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

/**
 * Next.js 16 Proxy (successor to middleware): server gate for /admin HTML.
 * Unauthenticated document requests still reach the page so RouteGuard can
 * show the password form, but AdminShell is withheld by the server page check.
 * Authenticated sessions are marked via request header for downstream use.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith(ROUTES.ADMIN)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_CONFIG.SESSION_COOKIE)?.value;
  const session = await verifyAdminSessionToken(token);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-admin-authenticated", session ? "1" : "0");

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");

  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
