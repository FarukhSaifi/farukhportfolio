import { createCipheriv, createDecipheriv, createHash, randomBytes, scryptSync } from "crypto";
import {
  ERROR_MESSAGES,
  HTTP_STATUS,
  LOG_MESSAGES,
  NETWORK,
  OAUTH_CONFIG,
  SERVER_UTILS_CONFIG,
  SPOTIFY_CONFIG,
} from "@/lib/constants";
import type { AppError } from "@/lib/interfaces";

const { ENV_VARS, CRYPTO, ERROR_CODES, MS_PER_MINUTE, NODE_ENV_PRODUCTION } = SERVER_UTILS_CONFIG;

let cachedTokenCipherKey: { secret: string; key: Buffer } | null = null;
let warnedTokenKeyFallback = false;

function resolveTokenEncryptionKey(): Buffer | null {
  const dedicatedSecret = process.env[ENV_VARS.TOKEN_ENCRYPTION_KEY]?.trim();
  const isProduction = process.env.NODE_ENV === NODE_ENV_PRODUCTION;

  // In production a dedicated key is mandatory: never derive it from the admin password.
  if (!dedicatedSecret && isProduction) {
    throw new Error(ERROR_MESSAGES.GENERAL.TOKEN_ENCRYPTION_KEY_REQUIRED);
  }

  if (!dedicatedSecret && !warnedTokenKeyFallback) {
    warnedTokenKeyFallback = true;
    console.warn(ERROR_MESSAGES.GENERAL.TOKEN_ENCRYPTION_KEY_DEV_FALLBACK);
  }

  const secret =
    dedicatedSecret ||
    process.env[ENV_VARS.AUTH_SECRET]?.trim() ||
    process.env[ENV_VARS.ADMIN_PASSWORD]?.trim();
  if (!secret) {
    return null;
  }

  if (cachedTokenCipherKey && cachedTokenCipherKey.secret === secret) {
    return cachedTokenCipherKey.key;
  }

  const key = scryptSync(secret, CRYPTO.TOKEN_KEY_SALT, CRYPTO.CIPHER_KEY_BYTES);
  cachedTokenCipherKey = { secret, key };
  return key;
}

/**
 * API Utilities
 *
 * Provides standardized API response creation and error handling.
 * Used across all API routes for consistent response formatting.
 */
export class ApiUtils {
  /**
   * Create standardized success response
   *
   * @param {T} data - Response data
   * @param {string} message - Success message
   * @param {number} statusCode - HTTP status code
   * @returns {object} Standardized success response
   */
  static createSuccessResponse<T>(
    data: T,
    message: string = SERVER_UTILS_CONFIG.DEFAULT_SUCCESS_MESSAGE,
    statusCode: number = HTTP_STATUS.OK,
  ): any {
    return { success: true, data, message, statusCode };
  }

  /**
   * Create standardized error response
   *
   * @param {string} message - Error message
   * @param {number} statusCode - HTTP status code
   * @param {any} details - Additional error details
   * @returns {object} Standardized error response
   */
  static createErrorResponse(
    message: string,
    statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
    details?: any,
  ): any {
    return { success: false, error: message, statusCode, data: details };
  }

  /**
   * Handle and standardize API errors
   *
   * @param {any} error - Error to handle
   * @returns {AppError} Standardized error object
   */
  static handleApiError(error: any): AppError {
    if (error instanceof Error) {
      return {
        code: ERROR_CODES.API,
        message: error.message,
        timestamp: new Date(),
        details: error,
      };
    }

    return {
      code: ERROR_CODES.UNKNOWN,
      message: ERROR_MESSAGES.GENERAL.UNKNOWN_ERROR,
      details: error,
      timestamp: new Date(),
    };
  }
}

/**
 * Spotify Utilities (Server-side)
 *
 * Provides Spotify API integration utilities for server-side operations.
 * Handles token management, response parsing, and API interactions.
 */
export class SpotifyUtils {
  /**
   * Parse Spotify currently playing response
   *
   * @param {any} data - Raw Spotify API response
   * @returns {object} Parsed currently playing data
   */
  static parseCurrentlyPlayingResponse(data: any) {
    if (!data.is_playing || !data.item) {
      return { isPlaying: false, isLastPlayed: false, track: null };
    }

    const item = data.item;

    // Tracks vs podcast episodes have different shapes
    if (item.type === SPOTIFY_CONFIG.ITEM_TYPE_EPISODE || (!item.artists && item.show)) {
      return {
        isPlaying: true,
        isLastPlayed: false,
        track: {
          title: item.name || SPOTIFY_CONFIG.UNKNOWN_EPISODE,
          artist: item.show?.publisher || item.show?.name || SPOTIFY_CONFIG.PODCAST_FALLBACK_ARTIST,
          album: item.show?.name || "",
          imageUrl: item.images?.[0]?.url || item.show?.images?.[0]?.url || "",
          songUrl: item.external_urls?.spotify || "",
        },
      };
    }

    return {
      isPlaying: true,
      isLastPlayed: false,
      track: {
        title: item.name || SPOTIFY_CONFIG.UNKNOWN_TRACK,
        artist: Array.isArray(item.artists)
          ? item.artists
              .map((a: { name?: string }) => a.name)
              .filter(Boolean)
              .join(SPOTIFY_CONFIG.ARTIST_SEPARATOR)
          : SPOTIFY_CONFIG.UNKNOWN_ARTIST,
        album: item.album?.name || "",
        imageUrl: item.album?.images?.[0]?.url || "",
        songUrl: item.external_urls?.spotify || "",
      },
    };
  }

  /**
   * Check if token is expired
   *
   * @param {number} expiry - Token expiry timestamp
   * @returns {boolean} True if token is expired
   */
  static isTokenExpired(expiry: number): boolean {
    return Date.now() >= expiry;
  }

  /**
   * Check if token is about to expire
   *
   * @param {number} expiry - Token expiry timestamp
   * @param {number} bufferMinutes - Buffer time in minutes
   * @returns {boolean} True if token is about to expire
   */
  static isTokenAboutToExpire(
    expiry: number,
    bufferMinutes: number = SPOTIFY_CONFIG.TOKEN_EXPIRY_BUFFER_MINUTES,
  ): boolean {
    const bufferMs = bufferMinutes * MS_PER_MINUTE;
    return Date.now() >= expiry - bufferMs;
  }

  /**
   * Get Spotify redirect URI based on environment
   * Prefer SPOTIFY_REDIRECT_URI when set (exact Dashboard match).
   */
  static getRedirectUri(): string {
    const override = process.env[ENV_VARS.SPOTIFY_REDIRECT_URI]?.trim();
    if (override) {
      return override;
    }

    return EnvironmentUtils.isProduction()
      ? SPOTIFY_CONFIG.REDIRECT_URI.PRODUCTION
      : SPOTIFY_CONFIG.REDIRECT_URI.DEVELOPMENT;
  }

  /**
   * Generate a PKCE code_verifier (43–128 chars).
   */
  static generateCodeVerifier(length: number = SPOTIFY_CONFIG.PKCE_VERIFIER_LENGTH): string {
    return randomBytes(length).toString(CRYPTO.BASE64URL_ENCODING).slice(0, length);
  }

  /**
   * Generate a random OAuth state value.
   */
  static generateOAuthState(): string {
    return randomBytes(SPOTIFY_CONFIG.OAUTH_STATE_BYTES).toString(CRYPTO.HEX_ENCODING);
  }

  /**
   * Create S256 code_challenge from a code_verifier.
   */
  static createCodeChallenge(verifier: string): string {
    return createHash(CRYPTO.HASH_ALGORITHM).update(verifier).digest(CRYPTO.BASE64URL_ENCODING);
  }

  /**
   * Encrypt an OAuth access/refresh token before writing to MongoDB (AES-256-GCM).
   * Format: `v1:<iv_b64url>:<authTag_b64url>:<ciphertext_b64url>`
   */
  static encryptToken(plaintext: string): string {
    if (!plaintext || plaintext.startsWith(CRYPTO.CIPHER_VERSION_PREFIX)) {
      return plaintext;
    }

    const key = resolveTokenEncryptionKey();
    if (!key) {
      return plaintext;
    }

    const iv = randomBytes(CRYPTO.CIPHER_IV_BYTES);
    const cipher = createCipheriv(CRYPTO.CIPHER_ALGORITHM, key, iv, {
      authTagLength: CRYPTO.CIPHER_TAG_BYTES,
    });
    const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
    const authTag = cipher.getAuthTag();

    return `${CRYPTO.CIPHER_VERSION_PREFIX}${iv.toString(CRYPTO.BASE64URL_ENCODING)}:${authTag.toString(CRYPTO.BASE64URL_ENCODING)}:${encrypted.toString(CRYPTO.BASE64URL_ENCODING)}`;
  }

  /**
   * Decrypt an AES-256-GCM OAuth token read from MongoDB.
   * Transparently returns legacy plaintext tokens so existing rows keep working until rotated.
   */
  static decryptToken(stored: string): string {
    if (!stored || !stored.startsWith(CRYPTO.CIPHER_VERSION_PREFIX)) {
      return stored;
    }

    const key = resolveTokenEncryptionKey();
    if (!key) {
      throw new Error("Token encryption key is required to decrypt stored OAuth token");
    }

    const payload = stored.slice(CRYPTO.CIPHER_VERSION_PREFIX.length);
    const parts = payload.split(":");
    if (parts.length !== 3) {
      throw new Error("Malformed encrypted OAuth token payload");
    }

    const [ivB64, tagB64, dataB64] = parts;
    const iv = Buffer.from(ivB64, CRYPTO.BASE64URL_ENCODING);
    const authTag = Buffer.from(tagB64, CRYPTO.BASE64URL_ENCODING);
    const ciphertext = Buffer.from(dataB64, CRYPTO.BASE64URL_ENCODING);

    if (iv.length !== CRYPTO.CIPHER_IV_BYTES || authTag.length !== CRYPTO.CIPHER_TAG_BYTES) {
      throw new Error("Invalid encrypted OAuth token IV or auth tag length");
    }

    const decipher = createDecipheriv(CRYPTO.CIPHER_ALGORITHM, key, iv, {
      authTagLength: CRYPTO.CIPHER_TAG_BYTES,
    });
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return decrypted.toString("utf8");
  }

  /**
   * Refresh Spotify access token using refresh token
   *
   * @param {string} refreshToken - Spotify refresh token
   * @returns {Promise<object|null>} Refreshed token data or null if failed
   */
  static async refreshSpotifyToken(refreshToken: string): Promise<{
    access_token: string;
    expires_in: number;
    token_type: string;
    refresh_token?: string;
  } | null> {
    try {
      const response = await fetch(SPOTIFY_CONFIG.AUTH_BASE_URL, {
        method: "POST",
        headers: {
          [SPOTIFY_CONFIG.HEADERS.CONTENT_TYPE]: SPOTIFY_CONFIG.HEADERS.FORM_URLENCODED,
          [SPOTIFY_CONFIG.HEADERS.AUTHORIZATION]: `${OAUTH_CONFIG.BASIC_AUTH_PREFIX}${Buffer.from(
            `${process.env[ENV_VARS.SPOTIFY_CLIENT_ID]}:${process.env[ENV_VARS.SPOTIFY_CLIENT_SECRET]}`,
          ).toString(OAUTH_CONFIG.BASE64_ENCODING)}`,
        },
        body: new URLSearchParams({
          grant_type: SPOTIFY_CONFIG.GRANT_TYPE.REFRESH_TOKEN,
          refresh_token: refreshToken,
        }),
        signal: AbortSignal.timeout(SPOTIFY_CONFIG.TOKEN_REFRESH_TIMEOUT_MS),
      });

      if (!response.ok) {
        console.error(LOG_MESSAGES.SPOTIFY.REFRESH_FAILED, response.status, response.statusText);
        return null;
      }

      const data = await response.json();
      return {
        access_token: data.access_token,
        expires_in: data.expires_in,
        token_type: data.token_type || SPOTIFY_CONFIG.DEFAULT_TOKEN_TYPE,
        ...(typeof data.refresh_token === "string" && data.refresh_token
          ? { refresh_token: data.refresh_token }
          : {}),
      };
    } catch (error) {
      console.error(LOG_MESSAGES.SPOTIFY.REFRESH_ERROR, error);
      return null;
    }
  }
}

/**
 * Environment Utilities
 *
 * Provides environment variable access and environment-specific logic.
 * Handles configuration management and environment detection.
 */
export class EnvironmentUtils {
  /**
   * Check if running in production mode
   *
   * @returns {boolean} True if in production
   */
  static isProduction(): boolean {
    return process.env[ENV_VARS.NODE_ENV] === NODE_ENV_PRODUCTION;
  }

  /**
   * Get Spotify client ID from environment
   *
   * @returns {string} Spotify client ID
   * @throws {Error} If client ID is not configured
   */
  static getSpotifyClientId(): string {
    const clientId = process.env[ENV_VARS.SPOTIFY_CLIENT_ID];
    if (!clientId) {
      throw new Error(ERROR_MESSAGES.SPOTIFY.CLIENT_ID_REQUIRED);
    }
    return clientId;
  }

  /**
   * Get Spotify client secret from environment
   *
   * @returns {string} Spotify client secret
   * @throws {Error} If client secret is not configured
   */
  static getSpotifyClientSecret(): string {
    const clientSecret = process.env[ENV_VARS.SPOTIFY_CLIENT_SECRET];
    if (!clientSecret) {
      throw new Error(ERROR_MESSAGES.SPOTIFY.CLIENT_SECRET_REQUIRED);
    }
    return clientSecret;
  }

  /**
   * OAuth redirect URIs carry authorization codes and PKCE cookies, so production
   * only accepts `https:` redirects. Local development keeps its loopback URI.
   *
   * @throws {Error} In production when the redirect URI is not HTTPS
   */
  static requireHttpsRedirectUri(uri: string): string {
    if (!EnvironmentUtils.isProduction()) {
      return uri;
    }
    try {
      if (new URL(uri).protocol === NETWORK.HTTPS_PREFIX.replace("//", "")) {
        return uri;
      }
    } catch {
      // Fall through to the error below for malformed URIs.
    }
    throw new Error(ERROR_MESSAGES.GENERAL.HTTPS_REQUIRED);
  }

  /**
   * Get MongoDB URI from environment
   *
   * @returns {string} MongoDB URI
   * @throws {Error} If MongoDB URI is not configured
   */
  static getMongodbUri(): string {
    const uri = process.env[ENV_VARS.MONGODB_URI];
    if (!uri) {
      throw new Error(ERROR_MESSAGES.DATABASE.MONGODB_URI_REQUIRED);
    }
    return uri;
  }
}
