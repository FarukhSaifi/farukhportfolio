import type { Collection } from "mongodb";

import { checkInMemoryRateLimit } from "@/lib/admin-session";
import { DATABASE_CONFIG, ERROR_MESSAGES, LOG_MESSAGES, SHARED_RATE_LIMIT_CONFIG } from "@/lib/constants";
import type {
  MongoErrorLike,
  RateLimitBucket,
  RateLimitResult,
  SharedRateLimitDocument,
} from "@/lib/interfaces";
import { getMongoClient } from "@/lib/mongodb-client";

/** Per-instance fallback, used only when MongoDB is unavailable. */
const fallbackBuckets = new Map<string, RateLimitBucket>();
let ttlIndexReady: Promise<void> | null = null;

async function getRateLimitCollection(): Promise<Collection<SharedRateLimitDocument>> {
  const client = await getMongoClient();
  const collection = client
    .db(DATABASE_CONFIG.DATABASE_NAME)
    .collection<SharedRateLimitDocument>(DATABASE_CONFIG.COLLECTIONS.RATE_LIMITS);

  // Documents are removed automatically once their window has ended.
  ttlIndexReady ??= collection
    .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0, name: SHARED_RATE_LIMIT_CONFIG.TTL_INDEX_NAME })
    .then(() => undefined)
    .catch((error: unknown) => {
      ttlIndexReady = null;
      throw error;
    });
  await ttlIndexReady;

  return collection;
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as MongoErrorLike).code === SHARED_RATE_LIMIT_CONFIG.MONGO_DUPLICATE_KEY_CODE
  );
}

/**
 * Atomically increment the fixed-window counter for `key`. A single upsert with an
 * aggregation-pipeline update resets the window when it has expired, so concurrent
 * requests on any serverless instance see one shared count.
 */
async function incrementWindow(
  collection: Collection<SharedRateLimitDocument>,
  key: string,
  windowMs: number,
  maxRequests: number,
): Promise<RateLimitResult> {
  const now = new Date();
  const freshResetAt = new Date(now.getTime() + windowMs);
  const windowActive = { $gt: ["$resetAt", now] };

  const doc = await collection.findOneAndUpdate(
    { _id: key },
    [
      {
        $set: {
          count: { $cond: [windowActive, { $add: ["$count", 1] }, 1] },
          resetAt: { $cond: [windowActive, "$resetAt", freshResetAt] },
        },
      },
      { $set: { expiresAt: "$resetAt" } },
    ],
    { upsert: true, returnDocument: "after" },
  );

  if (!doc) {
    throw new Error(ERROR_MESSAGES.GENERAL.RATE_LIMIT_DOCUMENT_MISSING);
  }

  if (doc.count > maxRequests) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((doc.resetAt.getTime() - now.getTime()) / SHARED_RATE_LIMIT_CONFIG.MS_PER_SECOND),
    );
    return { allowed: false, retryAfterSeconds };
  }

  return { allowed: true };
}

/**
 * Rate limit shared across all serverless instances, backed by MongoDB.
 * Falls back to the per-instance in-memory limiter if the store is unreachable.
 */
export async function consumeSharedRateLimit(
  scope: string,
  clientKey: string,
  windowMs: number,
  maxRequests: number,
): Promise<RateLimitResult> {
  const key = `${scope}:${clientKey}`;

  try {
    const collection = await getRateLimitCollection();
    try {
      return await incrementWindow(collection, key, windowMs, maxRequests);
    } catch (error) {
      // Two first requests can race to insert the same _id; the second upsert retries as an update.
      if (!isDuplicateKeyError(error)) {
        throw error;
      }
      return await incrementWindow(collection, key, windowMs, maxRequests);
    }
  } catch (error) {
    console.warn(LOG_MESSAGES.RATE_LIMIT.SHARED_STORE_UNAVAILABLE, error);
    return checkInMemoryRateLimit(fallbackBuckets, key, windowMs, maxRequests);
  }
}
