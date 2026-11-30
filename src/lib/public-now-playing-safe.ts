import { checkInMemoryRateLimit, getClientRateLimitKey, type RateLimitBucket } from "@/lib/admin-session";
import { HTTP_STATUS, NETWORK, PUBLIC_NOW_PLAYING_RATE_LIMIT } from "@/lib/constants";
import type { PublicNowPlayingPayload, SafePublicNowPlaying } from "@/lib/interfaces";
import type { NextApiRequest, NextApiResponse } from "next";

/**
 * Strip any accidental extra fields before sending public now-playing JSON.
 * Only non-sensitive track metadata + playback flags leave the server.
 */
export function sanitizePublicNowPlayingPayload(payload: PublicNowPlayingPayload): SafePublicNowPlaying {
  const timestamp =
    typeof payload.timestamp === "string" && payload.timestamp ? payload.timestamp : new Date().toISOString();
  const playedAt = typeof payload.playedAt === "string" && payload.playedAt ? payload.playedAt : timestamp;

  const track = payload.track
    ? {
        title: String(payload.track.title ?? ""),
        artist: String(payload.track.artist ?? ""),
        album: String(payload.track.album ?? ""),
        imageUrl: String(payload.track.imageUrl ?? ""),
        songUrl: String(payload.track.songUrl ?? ""),
      }
    : null;

  return {
    isPlaying: Boolean(payload.isPlaying),
    isLastPlayed: Boolean(payload.isLastPlayed),
    playedAt,
    timestamp,
    track,
    ...(payload.source ? { source: payload.source } : {}),
  };
}

const rateBuckets = new Map<string, RateLimitBucket>();

/**
 * Lightweight in-memory rate limit for public now-playing endpoints.
 * Best-effort on multi-instance deploys (per-process); no external dependency.
 */
export function enforcePublicNowPlayingRateLimit(req: NextApiRequest, res: NextApiResponse): boolean {
  const key = getClientRateLimitKey(
    req.headers[NETWORK.X_FORWARDED_FOR],
    req.socket?.remoteAddress,
    req.headers[NETWORK.X_REAL_IP],
  );
  const result = checkInMemoryRateLimit(
    rateBuckets,
    key,
    PUBLIC_NOW_PLAYING_RATE_LIMIT.WINDOW_MS,
    PUBLIC_NOW_PLAYING_RATE_LIMIT.MAX_PER_WINDOW,
    PUBLIC_NOW_PLAYING_RATE_LIMIT.BUCKET_CLEANUP_THRESHOLD,
  );

  if (!result.allowed) {
    res.setHeader(NETWORK.RETRY_AFTER, String(result.retryAfterSeconds));
    res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json({
      success: false,
      error: PUBLIC_NOW_PLAYING_RATE_LIMIT.TOO_MANY_REQUESTS_ERROR,
      statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
    });
    return false;
  }
  return true;
}
