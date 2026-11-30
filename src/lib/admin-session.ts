import { createHash, timingSafeEqual } from "crypto";
import { AUTH_CONFIG, NETWORK } from "@/lib/constants";
import type { AdminSession } from "@/lib/interfaces";
import { jwtVerify, SignJWT } from "jose";

const JWT_ALGORITHM = "HS256";
const JWT_ISSUER = "farukhportfolio";
const JWT_AUDIENCE = "admin";

export interface RateLimitBucket {
  count: number;
  resetAt: number;
}

function getAuthSigningKey(): Uint8Array | null {
  const secret = process.env.AUTH_SECRET?.trim() || process.env.ADMIN_PASSWORD?.trim();
  if (!secret) return null;
  const digest = createHash("sha256").update(`farukhportfolio-session:${secret}`).digest();
  return new Uint8Array(digest);
}

/** Constant-time string comparison via SHA-256 digests so lengths never leak. */
export function constantTimeEqual(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

/** Determine whether cookies should carry `Secure` (avoid breaking local `http://127.0.0.1` production runs). */
export function shouldUseSecureCookie(requestUrlOrHost?: string, forwardedProto?: string | null): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  if (forwardedProto) {
    return forwardedProto.split(",")[0]?.trim().toLowerCase() === "https";
  }
  if (requestUrlOrHost) {
    const lower = requestUrlOrHost.toLowerCase();
    if (lower.includes("localhost") || lower.includes("127.0.0.1")) {
      return false;
    }
  }
  return true;
}

/** Sign an authenticated admin session as a short-lived HS256 JWT. */
export async function signAdminSessionToken(session: AdminSession): Promise<string> {
  const key = getAuthSigningKey();
  if (!key) {
    throw new Error("Admin authentication secret is not configured");
  }

  return await new SignJWT({
    email: session.email,
    name: session.name ?? "Admin User",
    role: session.role ?? "admin",
  })
    .setProtectedHeader({ alg: JWT_ALGORITHM })
    .setSubject(session.id)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${AUTH_CONFIG.SESSION_MAX_AGE}s`)
    .sign(key);
}

/** Verify a signed admin session cookie; returns null for unsigned, tampered, or expired tokens. */
export async function verifyAdminSessionToken(token: string | undefined | null): Promise<AdminSession | null> {
  if (!token || typeof token !== "string") return null;

  const key = getAuthSigningKey();
  if (!key) return null;

  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: [JWT_ALGORITHM],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });

    if (!payload.sub || typeof payload.email !== "string" || payload.role !== "admin") {
      return null;
    }

    return {
      id: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : "Admin User",
      role: "admin",
      isAuthenticated: true,
    };
  } catch {
    return null;
  }
}

/**
 * Extract a rate-limit key from request identity headers.
 *
 * Do not trust the leftmost X-Forwarded-For hop alone — clients can prepend spoofed
 * IPs. Prefer platform `x-real-ip`, then the rightmost forwarded hop (closest to our
 * edge), then the socket remote address.
 */
export function getClientRateLimitKey(
  forwardedForHeader: string | string[] | null | undefined,
  remoteAddress?: string,
  realIpHeader?: string | string[] | null,
): string {
  const realIpRaw = Array.isArray(realIpHeader) ? realIpHeader[0] : realIpHeader;
  const realIp = typeof realIpRaw === "string" ? realIpRaw.trim() : "";
  if (realIp) return realIp;

  const forwarded = Array.isArray(forwardedForHeader) ? forwardedForHeader[0] : forwardedForHeader;
  if (typeof forwarded === "string" && forwarded.length > 0) {
    const parts = forwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const edgeIp = parts[parts.length - 1];
    if (edgeIp) return edgeIp;
  }

  return remoteAddress || NETWORK.UNKNOWN_CLIENT;
}

/** Lightweight shared in-memory sliding-window rate limiter. */
export function checkInMemoryRateLimit(
  buckets: Map<string, RateLimitBucket>,
  key: string,
  windowMs: number,
  maxRequests: number,
  cleanupThreshold = 2000,
): { allowed: true } | { allowed: false; retryAfterSeconds: number } {
  const now = Date.now();
  let bucket = buckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }

  bucket.count += 1;

  if (buckets.size > cleanupThreshold) {
    for (const [k, v] of buckets) {
      if (now >= v.resetAt) buckets.delete(k);
    }
  }

  if (bucket.count > maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  return { allowed: true };
}
