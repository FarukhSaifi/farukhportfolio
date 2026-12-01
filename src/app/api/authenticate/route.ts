import {
  constantTimeEqual,
  getClientRateLimitKey,
  signAdminSessionToken,
  verifySameOriginRequest,
} from "@/lib/admin-session";
import { AUTH_CONFIG, ERROR_MESSAGES, HTTP_STATUS, NETWORK, SHARED_RATE_LIMIT_CONFIG } from "@/lib/constants";
import { consumeSharedRateLimit } from "@/lib/shared-rate-limit";
import { ApiUtils } from "@/utils/server-utils";
import { type NextRequest, NextResponse } from "next/server";

const AUTH_RATE_WINDOW_MS = 60_000;
const AUTH_MAX_ATTEMPTS_PER_WINDOW = 10;
const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

/**
 * Admin credentials from environment (see .env.example).
 * RouteGuard sends password only; email defaults to ADMIN_EMAIL.
 */
function getAdminCredentials() {
  return {
    email: process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "",
    password: process.env.ADMIN_PASSWORD?.trim() ?? "",
  };
}

/**
 * API Route: Authenticate User
 *
 * Verifies admin credentials with constant-time comparison and issues an
 * HttpOnly HS256-signed JWT session cookie.
 */
export async function POST(request: NextRequest) {
  if (!verifySameOriginRequest(request.headers.get("origin"), request.headers.get("host"))) {
    return NextResponse.json(
      ApiUtils.createErrorResponse(ERROR_MESSAGES.GENERAL.CSRF_ORIGIN_MISMATCH, HTTP_STATUS.FORBIDDEN),
      { status: HTTP_STATUS.FORBIDDEN, headers: NO_STORE_HEADERS },
    );
  }

  const rateLimit = await consumeSharedRateLimit(
    SHARED_RATE_LIMIT_CONFIG.SCOPES.AUTH,
    getClientRateLimitKey(request.headers.get(NETWORK.X_FORWARDED_FOR), undefined, request.headers.get(NETWORK.X_REAL_IP)),
    AUTH_RATE_WINDOW_MS,
    AUTH_MAX_ATTEMPTS_PER_WINDOW,
  );

  if (!rateLimit.allowed) {
    return NextResponse.json(ApiUtils.createErrorResponse("Too many login attempts", HTTP_STATUS.TOO_MANY_REQUESTS), {
      status: HTTP_STATUS.TOO_MANY_REQUESTS,
      headers: {
        ...NO_STORE_HEADERS,
        [NETWORK.RETRY_AFTER]: String(rateLimit.retryAfterSeconds),
      },
    });
  }

  const adminCredentials = getAdminCredentials();
  if (!adminCredentials.email || !adminCredentials.password) {
    return NextResponse.json(
      ApiUtils.createErrorResponse("Admin authentication is not configured", HTTP_STATUS.SERVICE_UNAVAILABLE),
      { status: HTTP_STATUS.SERVICE_UNAVAILABLE, headers: NO_STORE_HEADERS },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(ApiUtils.createErrorResponse("Invalid JSON request body", HTTP_STATUS.BAD_REQUEST), {
      status: HTTP_STATUS.BAD_REQUEST,
      headers: NO_STORE_HEADERS,
    });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(ApiUtils.createErrorResponse("Invalid credentials format", HTTP_STATUS.BAD_REQUEST), {
      status: HTTP_STATUS.BAD_REQUEST,
      headers: NO_STORE_HEADERS,
    });
  }

  const { email, password } = body as { email?: unknown; password?: unknown };

  if (typeof password !== "string" || !password.trim()) {
    return NextResponse.json(ApiUtils.createErrorResponse("Password is required", HTTP_STATUS.BAD_REQUEST), {
      status: HTTP_STATUS.BAD_REQUEST,
      headers: NO_STORE_HEADERS,
    });
  }

  if (email !== undefined && typeof email !== "string") {
    return NextResponse.json(ApiUtils.createErrorResponse("Invalid credentials format", HTTP_STATUS.BAD_REQUEST), {
      status: HTTP_STATUS.BAD_REQUEST,
      headers: NO_STORE_HEADERS,
    });
  }

  if (typeof email === "string" && !email.trim()) {
    return NextResponse.json(ApiUtils.createErrorResponse("Invalid credentials format", HTTP_STATUS.BAD_REQUEST), {
      status: HTTP_STATUS.BAD_REQUEST,
      headers: NO_STORE_HEADERS,
    });
  }

  try {
    const sanitizedPassword = password.trim();
    const sanitizedEmail = typeof email === "string" ? email.trim().toLowerCase() : adminCredentials.email;

    const emailMatch = constantTimeEqual(sanitizedEmail, adminCredentials.email);
    const passwordMatch = constantTimeEqual(sanitizedPassword, adminCredentials.password);

    if (!emailMatch || !passwordMatch) {
      return NextResponse.json(ApiUtils.createErrorResponse("Invalid credentials", HTTP_STATUS.UNAUTHORIZED), {
        status: HTTP_STATUS.UNAUTHORIZED,
        headers: NO_STORE_HEADERS,
      });
    }

    const user = {
      id: "admin-1",
      email: adminCredentials.email,
      name: "Admin User",
      role: "admin" as const,
      isAuthenticated: true,
    };

    const sessionToken = await signAdminSessionToken(user);

    const response = NextResponse.json(
      ApiUtils.createSuccessResponse(
        {
          user,
          isAuthenticated: true,
        },
        "Login successful",
      ),
      { status: HTTP_STATUS.OK, headers: NO_STORE_HEADERS },
    );

    response.cookies.set(AUTH_CONFIG.SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      secure: AUTH_CONFIG.SECURE_COOKIE,
      sameSite: AUTH_CONFIG.SAME_SITE,
      maxAge: AUTH_CONFIG.SESSION_MAX_AGE,
      path: AUTH_CONFIG.COOKIE_PATH,
    });

    return response;
  } catch (error: unknown) {
    console.error("Authentication error:", error);
    return NextResponse.json(ApiUtils.createErrorResponse("Authentication failed", HTTP_STATUS.INTERNAL_SERVER_ERROR), {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      headers: NO_STORE_HEADERS,
    });
  }
}
