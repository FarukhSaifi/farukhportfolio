import { getClientRateLimitKey } from "@/lib/admin-session";
import {
  HTTP_STATUS,
  NETWORK,
  PUBLIC_NOW_PLAYING_RATE_LIMIT,
  SHARED_RATE_LIMIT_CONFIG,
} from "@/lib/constants";
import type { PublicNowPlayingPayload, SafePublicNowPlaying } from "@/lib/interfaces";
import { consumeSharedRateLimit } from "@/lib/shared-rate-limit";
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

/**
 * Rate limit for public now-playing endpoints, shared across serverless instances via MongoDB
 * (falls back to a per-instance limiter if the store is unavailable).
 */
export async function enforcePublicNowPlayingRateLimit(req: NextApiRequest, res: NextApiResponse): Promise<boolean> {
  const key = getClientRateLimitKey(
    req.headers[NETWORK.X_FORWARDED_FOR],
    req.socket?.remoteAddress,
    req.headers[NETWORK.X_REAL_IP],
  );
  const result = await consumeSharedRateLimit(
    SHARED_RATE_LIMIT_CONFIG.SCOPES.PUBLIC_NOW_PLAYING,
    key,
    PUBLIC_NOW_PLAYING_RATE_LIMIT.WINDOW_MS,
    PUBLIC_NOW_PLAYING_RATE_LIMIT.MAX_PER_WINDOW,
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
