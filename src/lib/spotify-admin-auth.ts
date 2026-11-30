import { verifyAdminSessionToken } from "@/lib/admin-session";
import { AUTH_CONFIG } from "@/lib/constants";
import type { AdminSession } from "@/lib/interfaces";
import type { NextApiRequest } from "next";

/**
 * Validate the signed admin session cookie for Pages Router API routes.
 * Never trust client-supplied music credentials — mutate tokens only when this passes.
 */
export async function requireAdminSession(req: NextApiRequest): Promise<AdminSession | null> {
  const raw = req.cookies?.[AUTH_CONFIG.SESSION_COOKIE];
  return verifyAdminSessionToken(raw);
}
