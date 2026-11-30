import { checkInMemoryRateLimit, getClientRateLimitKey, type RateLimitBucket } from "@/lib/admin-session";
import { HTTP_STATUS, NETWORK } from "@/lib/constants";
import { newsletterSubscribeResponse, subscribeToNewsletter } from "@/lib/newsletter";
import { ApiUtils } from "@/lib/server-utils";
import { getEmailValidationError } from "@/lib/validation";
import { type NextRequest, NextResponse } from "next/server";

const newsletterRateBuckets = new Map<string, RateLimitBucket>();
const NEWSLETTER_RATE_WINDOW_MS = 60_000;
const NEWSLETTER_MAX_REQUESTS = 8;
const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

export async function POST(request: NextRequest) {
  const rateLimit = checkInMemoryRateLimit(
    newsletterRateBuckets,
    getClientRateLimitKey(
      request.headers.get(NETWORK.X_FORWARDED_FOR),
      undefined,
      request.headers.get(NETWORK.X_REAL_IP),
    ),
    NEWSLETTER_RATE_WINDOW_MS,
    NEWSLETTER_MAX_REQUESTS,
  );

  if (!rateLimit.allowed) {
    return NextResponse.json(
      ApiUtils.createErrorResponse("Too many requests. Please try again shortly.", HTTP_STATUS.TOO_MANY_REQUESTS),
      {
        status: HTTP_STATUS.TOO_MANY_REQUESTS,
        headers: {
          ...NO_STORE_HEADERS,
          [NETWORK.RETRY_AFTER]: String(rateLimit.retryAfterSeconds),
        },
      },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(ApiUtils.createErrorResponse("Invalid JSON request body.", HTTP_STATUS.BAD_REQUEST), {
      status: HTTP_STATUS.BAD_REQUEST,
      headers: NO_STORE_HEADERS,
    });
  }

  if (!rawBody || typeof rawBody !== "object") {
    return NextResponse.json(ApiUtils.createErrorResponse("Invalid request payload.", HTTP_STATUS.BAD_REQUEST), {
      status: HTTP_STATUS.BAD_REQUEST,
      headers: NO_STORE_HEADERS,
    });
  }

  try {
    const body = rawBody as { email?: unknown; website?: unknown };
    if (body.email !== undefined && typeof body.email !== "string") {
      return NextResponse.json(
        ApiUtils.createErrorResponse("Please enter a valid email address.", HTTP_STATUS.BAD_REQUEST),
        { status: HTTP_STATUS.BAD_REQUEST, headers: NO_STORE_HEADERS },
      );
    }

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const honeypot = typeof body.website === "string" ? body.website.trim() : "";

    if (honeypot) {
      return NextResponse.json(
        ApiUtils.createSuccessResponse({ alreadySubscribed: false }, "Thanks for subscribing!"),
        { status: HTTP_STATUS.OK, headers: NO_STORE_HEADERS },
      );
    }

    const validationError = getEmailValidationError(email);
    if (validationError) {
      return NextResponse.json(ApiUtils.createErrorResponse(validationError, HTTP_STATUS.BAD_REQUEST), {
        status: HTTP_STATUS.BAD_REQUEST,
        headers: NO_STORE_HEADERS,
      });
    }

    const result = await subscribeToNewsletter(email);
    const { body: responseBody, status } = newsletterSubscribeResponse(result);

    return NextResponse.json(responseBody, { status, headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("Newsletter subscribe error:", error);
    return NextResponse.json(
      ApiUtils.createErrorResponse(
        "Could not subscribe right now. Please try again later.",
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
      ),
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR, headers: NO_STORE_HEADERS },
    );
  }
}
