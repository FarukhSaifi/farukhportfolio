import { verifySameOriginRequest } from "@/lib/admin-session";
import { AUTH_CONFIG, ERROR_MESSAGES, HTTP_STATUS } from "@/lib/constants";
import { ApiUtils } from "@/utils/server-utils";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Clear the admin session cookie.
 */
export async function POST(request: NextRequest) {
  if (!verifySameOriginRequest(request.headers.get("origin"), request.headers.get("host"))) {
    return NextResponse.json(
      ApiUtils.createErrorResponse(ERROR_MESSAGES.GENERAL.CSRF_ORIGIN_MISMATCH, HTTP_STATUS.FORBIDDEN),
      { status: HTTP_STATUS.FORBIDDEN, headers: { "Cache-Control": "no-store" } },
    );
  }

  const response = NextResponse.json(ApiUtils.createSuccessResponse({ isAuthenticated: false }, "Signed out"), {
    status: HTTP_STATUS.OK,
    headers: { "Cache-Control": "no-store" },
  });

  response.cookies.set(AUTH_CONFIG.SESSION_COOKIE, "", {
    httpOnly: true,
    secure: AUTH_CONFIG.SECURE_COOKIE,
    sameSite: AUTH_CONFIG.SAME_SITE,
    maxAge: 0,
    path: AUTH_CONFIG.COOKIE_PATH,
  });

  return response;
}
