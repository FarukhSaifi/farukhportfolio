import { shouldUseSecureCookie } from "@/lib/admin-session";
import { AUTH_CONFIG, HTTP_STATUS } from "@/lib/constants";
import { ApiUtils } from "@/lib/server-utils";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Clear the admin session cookie.
 */
export async function POST(request: NextRequest) {
  const response = NextResponse.json(ApiUtils.createSuccessResponse({ isAuthenticated: false }, "Signed out"), {
    status: HTTP_STATUS.OK,
    headers: { "Cache-Control": "no-store" },
  });

  response.cookies.set(AUTH_CONFIG.SESSION_COOKIE, "", {
    httpOnly: true,
    secure: shouldUseSecureCookie(request.url, request.headers.get("x-forwarded-proto")),
    sameSite: AUTH_CONFIG.SAME_SITE,
    maxAge: 0,
    path: AUTH_CONFIG.COOKIE_PATH,
  });

  return response;
}
