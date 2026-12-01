import { createHash, scryptSync, timingSafeEqual } from "crypto";
import {
  ADMIN_SESSION_CONFIG,
  AUTH_CONFIG,
  ERROR_MESSAGES,
  NETWORK,
  SHARED_RATE_LIMIT_CONFIG,
} from "@/lib/constants";
import type { AdminSession, RateLimitBucket, RateLimitResult } from "@/lib/interfaces";
import { jwtVerify, SignJWT } from "jose";

const {
  JWT_ALGORITHM,
  JWT_ISSUER,
  JWT_AUDIENCE,
  JWT_KEY_SALT,
  SIGNING_KEY_BYTES,
  DEFAULT_NAME,
  ADMIN_ROLE,
  HASH_ALGORITHM,
  LOOPBACK_HOSTS,
  TRAILING_SLASH_PATTERN,
} = ADMIN_SESSION_CONFIG;

function isLoopbackHost(hostname: string): boolean {
  return LOOPBACK_HOSTS.some((loopback) => loopback === hostname);
}

let cachedSigningKey: { secret: string; key: Uint8Array } | null = null;
let warnedMissingAuthSecret = false;

function getAuthSigningKey(): Uint8Array | null {
  const authSecret = process.env.AUTH_SECRET?.trim();
  const fallbackPassword = process.env.ADMIN_PASSWORD?.trim();
  if (!authSecret && process.env.NODE_ENV === "production") {
    // Fail closed: never sign sessions with a key derived from the admin password in production.
    if (!warnedMissingAuthSecret) {
      warnedMissingAuthSecret = true;
      console.error(ERROR_MESSAGES.GENERAL.AUTH_SECRET_REQUIRED);
    }
    return null;
  }

  if (!authSecret && !warnedMissingAuthSecret) {
    warnedMissingAuthSecret = true;
    console.warn(ERROR_MESSAGES.GENERAL.AUTH_SECRET_DEV_FALLBACK);
  }

  const secret = authSecret || fallbackPassword;
  if (!secret) {
    return null;
  }

  if (cachedSigningKey && cachedSigningKey.secret === secret) {
    return cachedSigningKey.key;
  }

  const derived = scryptSync(secret, JWT_KEY_SALT, SIGNING_KEY_BYTES);
  const key = new Uint8Array(derived);
  cachedSigningKey = { secret, key };
  return key;
}

/**
 * Verify that a state-changing request (POST/DELETE) originates from the same site when
 * an `Origin` header is present (CSRF defense-in-depth alongside SameSite=Lax cookies).
 */
export function verifySameOriginRequest(
  originHeader: string | string[] | null | undefined,
  hostHeader: string | string[] | null | undefined,
): boolean {
  const originRaw = Array.isArray(originHeader) ? originHeader[0] : originHeader;
  const origin = typeof originRaw === "string" ? originRaw.trim() : "";
  if (!origin) {
    return true;
  }

  const hostRaw = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
  const host = typeof hostRaw === "string" ? hostRaw.trim().toLowerCase() : "";

  try {
    const parsedOrigin = new URL(origin);
    if (host && parsedOrigin.host.toLowerCase() === host) {
      return true;
    }

    const configuredBase = process.env.NEXT_PUBLIC_BASE_URL?.trim().replace(TRAILING_SLASH_PATTERN, "");
    if (configuredBase && parsedOrigin.origin.toLowerCase() === configuredBase.toLowerCase()) {
      return true;
    }

    if (
      process.env.NODE_ENV !== "production" &&
      isLoopbackHost(parsedOrigin.hostname)
    ) {
      return true;
    }
  } catch {
    return false;
  }

  return false;
}

/** Constant-time string comparison via SHA-256 digests so lengths never leak. */
export function constantTimeEqual(a: string, b: string): boolean {
  const hashA = createHash(HASH_ALGORITHM).update(a).digest();
  const hashB = createHash(HASH_ALGORITHM).update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

/** Determine whether cookies should carry `Secure` (avoid breaking local `http://127.0.0.1` production runs). */
export function shouldUseSecureCookie(requestUrlOrHost?: string, forwardedProto?: string | null): boolean {
  if (process.env.NODE_ENV !== "production") {
    return false;
  }
  if (forwardedProto) {
    return forwardedProto.split(",")[0]?.trim().toLowerCase() === "https";
  }
  if (requestUrlOrHost) {
    const lower = requestUrlOrHost.toLowerCase();
    if (LOOPBACK_HOSTS.some((loopback) => lower.includes(loopback))) {
      return false;
    }
  }
  return true;
}

/** Sign an authenticated admin session as a short-lived HS256 JWT. */
export async function signAdminSessionToken(session: AdminSession): Promise<string> {
  const key = getAuthSigningKey();
  if (!key) {
    throw new Error(ERROR_MESSAGES.GENERAL.AUTH_SECRET_NOT_CONFIGURED);
  }

  return await new SignJWT({
    email: session.email,
    name: session.name ?? DEFAULT_NAME,
    role: session.role ?? ADMIN_ROLE,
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
  if (!token || typeof token !== "string") {
    return null;
  }

  const key = getAuthSigningKey();
  if (!key) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: [JWT_ALGORITHM],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });

    if (!payload.sub || typeof payload.email !== "string" || payload.role !== ADMIN_ROLE) {
      return null;
    }

    return {
      id: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : DEFAULT_NAME,
      role: ADMIN_ROLE,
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
  if (realIp) {
    return realIp;
  }

  const forwarded = Array.isArray(forwardedForHeader) ? forwardedForHeader[0] : forwardedForHeader;
  if (typeof forwarded === "string" && forwarded.length > 0) {
    const parts = forwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const edgeIp = parts[parts.length - 1];
    if (edgeIp) {
      return edgeIp;
    }
  }

  return remoteAddress || NETWORK.UNKNOWN_CLIENT;
}

/** Lightweight shared in-memory sliding-window rate limiter. */
export function checkInMemoryRateLimit(
  buckets: Map<string, RateLimitBucket>,
  key: string,
  windowMs: number,
  maxRequests: number,
  cleanupThreshold: number = SHARED_RATE_LIMIT_CONFIG.IN_MEMORY_CLEANUP_THRESHOLD,
): RateLimitResult {
  const now = Date.now();
  let bucket = buckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }

  bucket.count += 1;

  if (buckets.size > cleanupThreshold) {
    for (const [k, v] of buckets) {
      if (now >= v.resetAt) {
        buckets.delete(k);
      }
    }
  }

  if (bucket.count > maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / SHARED_RATE_LIMIT_CONFIG.MS_PER_SECOND)),
    };
  }

  return { allowed: true };
}
