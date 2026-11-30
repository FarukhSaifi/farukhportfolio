import type { Metadata } from "next";
import { cookies } from "next/headers";

import { AdminShell } from "@/components/admin/AdminShell";
import { verifyAdminSessionToken } from "@/lib/admin-session";
import { AUTH_CONFIG, PRIVATE_ROUTE_TITLES } from "@/lib/constants";
import { buildPrivateRouteMetadata } from "@/lib/seo";

/** Private route — no SEO/social metadata; block indexing. */
export const metadata: Metadata = buildPrivateRouteMetadata(PRIVATE_ROUTE_TITLES.ADMIN);

/**
 * Server gate: do not ship AdminShell HTML/JS until a valid session cookie exists.
 * RouteGuard still owns the password form UX for unauthenticated visits.
 */
export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_CONFIG.SESSION_COOKIE)?.value;
  const session = await verifyAdminSessionToken(token);

  if (!session) {
    return null;
  }

  return <AdminShell />;
}
