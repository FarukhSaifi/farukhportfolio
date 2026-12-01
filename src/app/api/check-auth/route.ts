import { verifyAdminSessionToken } from "@/lib/admin-session";
import { AUTH_CONFIG, HTTP_STATUS } from "@/lib/constants";
import { ApiUtils } from "@/utils/server-utils";
import { type NextRequest, NextResponse } from "next/server";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

/**
 * API Route: Check Authentication Status
 *
 * Verifies the signed HttpOnly session cookie via JWT signature and expiry.
 */
export async function GET(request: NextRequest) {
  try {
    const authSession = request.cookies.get(AUTH_CONFIG.SESSION_COOKIE)?.value;
    const user = await verifyAdminSessionToken(authSession);

    if (user) {
      return NextResponse.json(
        ApiUtils.createSuccessResponse({
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          },
          isAuthenticated: true,
        }),
        { status: HTTP_STATUS.OK, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(
      ApiUtils.createSuccessResponse({
        user: null,
        isAuthenticated: false,
      }),
      { status: HTTP_STATUS.OK, headers: NO_STORE_HEADERS },
    );
  } catch (error: unknown) {
    console.error("Check auth error:", error);
    return NextResponse.json(
      ApiUtils.createErrorResponse("Unable to verify session", HTTP_STATUS.INTERNAL_SERVER_ERROR),
      {
        status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
        headers: NO_STORE_HEADERS,
      },
    );
  }
}
