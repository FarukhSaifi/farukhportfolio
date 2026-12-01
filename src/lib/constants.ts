/**
 * App-wide constants. Prefer `@/lib/constants`.
 */

import type { SocialSharePlatform } from "@/lib/interfaces";

// --- blog ---
/** Local MDX directories relative to project root (passed to getPosts). */
export const MDX_CONTENT_PATHS = {
  BLOG: ["src", "app", "blog", "posts"],
  WORK: ["src", "app", "work", "projects"],
} as const;

export const BLOG_CONFIG = {
  PUBLISHED_STATUS: "published",
  SUMMARY_MAX_LENGTH: 160,
  SYNCAPP_PAGE_LIMIT: 50,
  /** Upper bound on SyncApp list pages fetched per build/revalidation. */
  SYNCAPP_MAX_PAGES: 20,
  SOURCE_LOCAL: "local",
  SOURCE_SYNCAPP: "syncapp",
  ELLIPSIS: "...",
  /** Fenced code blocks, stripped when building a plain-text summary */
  FENCED_CODE_PATTERN: /```[\s\S]*?```/g,
  /** Markdown punctuation removed from summaries */
  MARKDOWN_SYNTAX_PATTERN: /[#*`_~[\]()]/g,
  WHITESPACE_PATTERN: /\s+/g,
  /** Content that starts with an autolink or mailto link is not HTML */
  HTML_AUTOLINK_PATTERN: /^<(?:https?:\/\/|mailto:)/i,
  INTERSECTION_ROOT_MARGIN: "200px",
} as const;

/** SyncApp post bodies that start with one of these HTML block tags are treated as HTML, not Markdown/MDX. */
export const HTML_BLOCK_TAG_PATTERN =
  /^(?:<!doctype\b|<!--[\s\S]*?-->\s*<|<(?:h[1-6]|p|div|section|article|header|main|ul|ol|blockquote|pre|table|figure|hr)\b[^>]*>)/i;

/** Tags kept when rendering SyncApp HTML; everything else is dropped. */
export const SYNCAPP_ALLOWED_HTML_TAGS: ReadonlySet<string> = new Set([
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "br",
  "hr",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "del",
  "mark",
  "small",
  "sub",
  "sup",
  "blockquote",
  "pre",
  "code",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "div",
  "span",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "figure",
  "figcaption",
  "details",
  "summary",
]);

/** Share-button targets keyed by `socialSharing.platforms` keys in `once-ui.config.ts`. */
export const SOCIAL_SHARE_PLATFORMS: Record<string, SocialSharePlatform> = {
  x: {
    name: "x",
    icon: "twitter",
    label: "X",
    generateUrl: (title, url) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
  },
  linkedin: {
    name: "linkedin",
    icon: "linkedin",
    label: "LinkedIn",
    generateUrl: (_title, url) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  },
  facebook: {
    name: "facebook",
    icon: "facebook",
    label: "Facebook",
    generateUrl: (_title, url) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  },
  pinterest: {
    name: "pinterest",
    icon: "pinterest",
    label: "Pinterest",
    generateUrl: (title, url) =>
      `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&description=${encodeURIComponent(title)}`,
  },
  whatsapp: {
    name: "whatsapp",
    icon: "whatsapp",
    label: "WhatsApp",
    generateUrl: (title, url) => `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
  },
  reddit: {
    name: "reddit",
    icon: "reddit",
    label: "Reddit",
    generateUrl: (title, url) =>
      `https://reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
  },
  telegram: {
    name: "telegram",
    icon: "telegram",
    label: "Telegram",
    generateUrl: (title, url) =>
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
  },
  email: {
    name: "email",
    icon: "email",
    label: "Email",
    generateUrl: (title, url) =>
      `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`Check out this post: ${url}`)}`,
  },
};

/** Fenced code language that should render as a diagram (Dev.to / SyncApp / MDX). */
export const MERMAID_LANGUAGE = "mermaid";

export const MERMAID_CONFIG = {
  SECURITY_LEVEL: "strict",
  THEME_DARK: "dark",
  THEME_LIGHT: "default",
  /** Fail closed if dynamic import / render never settles (e.g. blocked /_next chunks). */
  RENDER_TIMEOUT_MS: 15_000,
  /**
   * Shape-delimiter chars that must be quoted inside node labels
   * (e.g. `D[Tracking Server (Blocked)]` → `D["Tracking Server (Blocked)"]`).
   */
  LABEL_RESERVED_CHARS: /[()[\]{}]/,
  /** Escape used for a `"` inside a quoted Mermaid label */
  QUOTE_ESCAPE: "#quot;",
  QUOTE_PATTERN: /"/g,
  /** Leading and trailing newlines around a chart source */
  EDGE_NEWLINES_PATTERN: /^\n+|\n+$/g,
  /** `subgraph Title` lines (multiline) whose title is not already quoted */
  SUBGRAPH_LINE_PATTERN: /^(\s*subgraph\s+)(?!["'])([^\n]+)$/gm,
  /** Titles that need no quoting (word chars, dots, dashes) */
  SUBGRAPH_PLAIN_TITLE_PATTERN: /^[\w.-]+$/,
  /** `id [Title]` subgraph forms, left untouched */
  SUBGRAPH_EXPLICIT_ID_PATTERN: /^\S+\s*\[/,
  /** Node shapes whose labels are quoted when they contain reserved chars */
  SQUARE_NODE_PATTERN: /\b([A-Za-z][\w-]*)\[(?!")([^\]\n]*)\]/g,
  ROUND_NODE_PATTERN: /\b([A-Za-z][\w-]*)\((?!")([^)\n]*)\)/g,
  DIAMOND_NODE_PATTERN: /\b([A-Za-z][\w-]*)\{(?!")([^}\n]*)\}/g,
  /** Color scheme names derived from the page theme */
  COLOR_SCHEME: {
    DARK: "dark",
    LIGHT: "light",
  },
  /** Attribute on `<html>` that holds the active theme */
  THEME_DOM_ATTRIBUTE: "data-theme",
} as const;

export const MERMAID_MESSAGES = {
  RENDER_FAILED: "Unable to render Mermaid diagram.",
  LOADING: "Loading diagram…",
  EMPTY_CHART: "Diagram source is empty.",
} as const;

// --- syncapp ---
export const SYNCAPP_CONFIG = {
  PRODUCTION_API_BASE: "https://sync-app-server.vercel.app/api",
  /** JWT default is 7d; refresh cache slightly earlier. */
  TOKEN_CACHE_MS: 6 * 24 * 60 * 60 * 1000,
  FETCH_REVALIDATE_SECONDS: 300,
  FETCH_TIMEOUT_MS: 8000,
} as const;

// --- routes ---
// App route paths (for href, redirects, route checks)
export const ROUTES = {
  HOME: "/",
  ABOUT: "/about",
  WORK: "/work",
  BLOG: "/blog",
  GALLERY: "/gallery",
  ADMIN: "/admin",
  SPOTIFY_AUTH: "/spotify-auth",
  SPOTIFY_SUCCESS: "/spotify-success",
  YOUTUBE_MUSIC_SUCCESS: "/youtube-music-success",
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  /** Unified music service routes — pass `?service=spotify|youtube_music|apple_music` */
  MUSIC: {
    AUTH: "/api/music/auth",
    EXCHANGE_CODE: "/api/music/exchange-code",
    GET_TOKEN: "/api/music/get-token",
    REFRESH_TOKEN: "/api/music/refresh-token",
    DISCONNECT: "/api/music/disconnect",
    PUBLIC_NOW_PLAYING: "/api/music/public-now-playing",
  },
  AUTH: {
    AUTHENTICATE: "/api/authenticate",
    CHECK_AUTH: "/api/check-auth",
    LOGOUT: "/api/logout",
  },
  OG_GENERATE: "/api/og/generate",
} as const;

/** Unified music API service query / body key (?service=spotify) */
export const MUSIC_SERVICE_QUERY = "service" as const;

/**
 * Public now-playing aggregate (About): Spotify live → freshest non–youtube_music last-played.
 * Use with `/api/music/public-now-playing?service=all`.
 */
export const MUSIC_AGGREGATE_SERVICE = "all" as const;

/** Admin dashboard service tab query key (?tab=spotify) */
export const ADMIN_TAB_QUERY = "tab" as const;

/** Admin dashboard tab ids (URL ?tab= values) — distinct from DATABASE_CONFIG.MUSIC_SERVICES */
export const ADMIN_SERVICE_IDS = {
  SPOTIFY: "spotify",
  YOUTUBE_MUSIC: "youtube-music",
  APPLE_MUSIC: "apple-music",
} as const;

export const DEFAULT_ADMIN_SERVICE_ID = ADMIN_SERVICE_IDS.SPOTIFY;

// --- network ---
/** Shared URL / host helpers for OAuth redirects and public rate limiting */
export const NETWORK = {
  HTTPS_PREFIX: "https://",
  HTTP_PREFIX: "http://",
  DEFAULT_DEV_PORT: "3000",
  X_FORWARDED_FOR: "x-forwarded-for",
  X_REAL_IP: "x-real-ip",
  UNKNOWN_CLIENT: "unknown",
  RETRY_AFTER: "Retry-After",
} as const;

/** Hire / consult CTA copy shared by work + blog detail pages. */
export const HIRE_CONSULT_CTA = {
  SECTION_ID: "hire-consult",
  SECTION_NAME: "Hire / consult",
  HEADING: "Let's build something together",
  DESCRIPTION:
    "Need a Senior React/Next.js Engineer or Consultant for your product? Book a call or email me.",
  PRIMARY_LABEL: "Schedule a call",
  PRIMARY_CTA_ID: "hire-schedule-call",
  SECONDARY_LABEL: "Email me",
  SECONDARY_CTA_ID: "hire-email",
} as const;

/** Private-route metadata titles (noindex layouts). */
export const PRIVATE_ROUTE_TITLES = {
  ADMIN: "Admin",
  SPOTIFY_AUTH: "Spotify Auth",
  SPOTIFY_SUCCESS: "Spotify Success",
  YOUTUBE_MUSIC_SUCCESS: "YouTube Music Success",
} as const;

/** OAuth token exchange auth modes for shared music lifecycle handlers */
export const OAUTH_TOKEN_AUTH = {
  BASIC: "basic",
  BODY_SECRET: "body_secret",
} as const;

/** In-memory rate limit for public now-playing endpoints */
/** Shared (MongoDB-backed) rate limits for serverless routes that must survive across instances. */
export const SHARED_RATE_LIMIT_CONFIG = {
  TTL_INDEX_NAME: "rate_limits_expires_at_ttl",
  MONGO_DUPLICATE_KEY_CODE: 11000,
  MS_PER_SECOND: 1000,
  IN_MEMORY_CLEANUP_THRESHOLD: 2000,
  SCOPES: {
    AUTH: "auth",
    NEWSLETTER: "newsletter",
    PUBLIC_NOW_PLAYING: "public-now-playing",
  },
} as const;

export const PUBLIC_NOW_PLAYING_RATE_LIMIT = {
  WINDOW_MS: 60_000,
  MAX_PER_WINDOW: 90,
  BUCKET_CLEANUP_THRESHOLD: 5_000,
  TOO_MANY_REQUESTS_ERROR: "Too many requests",
} as const;

// Auth / session (admin password protection)
export const AUTH_CONFIG = {
  SESSION_COOKIE: "auth-session",
  SESSION_MAX_AGE: 86400, // 24 hours
  COOKIE_PATH: "/",
  SAME_SITE: "lax",
  /** Every auth and OAuth cookie is marked Secure (HTTPS + loopback safe). */
  SECURE_COOKIE: true,
} as const;

// Admin session JWT (HS256) parameters. The salt is a public domain separator, not a secret.
export const ADMIN_SESSION_CONFIG = {
  JWT_ALGORITHM: "HS256",
  JWT_ISSUER: "farukhportfolio",
  JWT_AUDIENCE: "admin",
  JWT_KEY_SALT: "farukhportfolio-admin-jwt-hs256-v1",
  SIGNING_KEY_BYTES: 32,
  DEFAULT_NAME: "Admin User",
  ADMIN_ROLE: "admin",
  HASH_ALGORITHM: "sha256",
  LOOPBACK_HOSTS: ["localhost", "127.0.0.1"],
  TRAILING_SLASH_PATTERN: /\/$/,
} as const;

// Shared HTTP method strings used by Spotify API routes
export const HTTP_METHODS = {
  GET: "GET",
  POST: "POST",
  DELETE: "DELETE",
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  FOUND: 302,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
} as const;
/** Shared OAuth HTTP auth helpers for music lifecycle handlers */
export const OAUTH_CONFIG = {
  BASIC_AUTH_PREFIX: "Basic ",
  DEFAULT_CLIENT_SECRET_PARAM: "client_secret",
  BASE64_ENCODING: "base64",
} as const;

/** Browser / DOM strings used by public music clients */
export const BROWSER_API = {
  ABORT_ERROR_NAME: "AbortError",
  VISIBILITY_CHANGE: "visibilitychange",
  VISIBILITY_VISIBLE: "visible",
} as const;

// --- database ---
// Database Configuration
export const DATABASE_CONFIG = {
  DATABASE_NAME: "syncapp",
  /**
   * Music OAuth services stored together in SERVICE_CREDENTIALS, keyed by `service`.
   * Collection name stays `spotify_credentials` for existing Spotify documents.
   */
  MUSIC_SERVICES: {
    SPOTIFY: "spotify",
    YOUTUBE_MUSIC: "youtube_music",
    APPLE_MUSIC: "apple_music",
  },
  COLLECTIONS: {
    /** SyncApp platform credentials (LinkedIn, DEV.to, etc.) — do not store music OAuth here */
    CREDENTIALS: "credentials",
    /**
     * Unified music OAuth document (one per user_id) with nested
     * `spotify` / `youtube_music` / `apple_music` token objects.
     * Collection name kept for existing data.
     */
    SERVICE_CREDENTIALS: "spotify_credentials",
    /**
     * Pre-unified YouTube Music tokens collection.
     * Migrated into SERVICE_CREDENTIALS.youtube_music on read.
     */
    YOUTUBE_MUSIC_CREDENTIALS_LEGACY: "youtube_music_credentials",
    /** Shared last-played metadata for all music services (keyed by `service`). */
    MUSIC_LAST_PLAYED: "music_last_played",
    /** Shared fixed-window request counters (TTL-expired via `expiresAt`). */
    RATE_LIMITS: "rate_limits",
  },
  /**
   * About last-played window when not currently listening.
   * Freshest music_last_played older than this is hidden.
   */
  LAST_PLAYED_FRESHNESS_MS: 30 * 60 * 1000,
  USER_IDS: {
    PUBLIC: 5,
  },
  // Tuned for Vercel serverless + low-concurrency Spotify token reads (OLTP).
  CONNECTION_OPTIONS: {
    maxPoolSize: 5, // One pool per warm function instance; Spotify API is low concurrency
    minPoolSize: 0, // Avoid idle connections between invocations
    maxIdleTimeMS: 20_000, // Release unused sockets quickly in serverless
    connectTimeoutMS: 15_000, // SRV DNS + TLS can exceed 5s on cold starts
    serverSelectionTimeoutMS: 15_000, // Replica set discovery / failover window
    socketTimeoutMS: 30_000, // Short token reads; fail fast on hung sockets
  },
  CONNECT_RETRY: {
    MAX_ATTEMPTS: 3,
    BASE_DELAY_MS: 500,
  },
} as const;

// --- music ---
/** About NowPlaying widget layout / image host markers */
export const NOW_PLAYING_UI = {
  UNOPTIMIZED_IMAGE_HOST_MARKERS: ["ytimg.com", "ggpht.com", "mzstatic.com"] as const,
  MARQUEE_MAX_WIDTH_BUTTON: 180,
  MARQUEE_MAX_WIDTH_HOVER: 200,
  BUTTON_ID: "now-playing-link",
  FALLBACK_HREF: "#",
  AVATAR_MARGIN_LEFT: "-1.5rem",
  AVATAR_MARGIN_RIGHT: "0.25rem",
  HOVER_PANEL: {
    TOP: "110%",
    MIN_WIDTH: "260px",
    Z_INDEX: 20,
    BORDER_RADIUS: "12px",
    BOX_SHADOW: "0 8px 24px rgba(0,0,0,0.2)",
    PADDING: "12px",
    STATUS_FONT_SIZE: 11,
    META_FONT_SIZE: 12,
    TITLE_FONT_WEIGHT: 600,
  },
} as const;

// Spotify Configuration
export const SPOTIFY_CONFIG = {
  SCOPES: ["user-read-currently-playing", "user-read-playback-state", "user-read-recently-played"],
  API_BASE_URL: "https://api.spotify.com/v1",
  AUTH_BASE_URL: "https://accounts.spotify.com/api/token",
  AUTHORIZE_URL: "https://accounts.spotify.com/authorize",
  CURRENTLY_PLAYING_PATH: "/me/player/currently-playing",
  /** Include podcasts; without this Spotify often returns item: null for episodes */
  CURRENTLY_PLAYING_ADDITIONAL_TYPES: "track,episode",
  REDIRECT_URI: {
    PRODUCTION: `${(process.env.NEXT_PUBLIC_BASE_URL || "https://farukh.me").replace(/\/$/, "")}/spotify-success`,
    // Spotify rejects `localhost` — use loopback IP (http allowed only for 127.0.0.1 / ::1)
    // Register this exact URI in the Spotify Developer Dashboard redirect settings.
    DEVELOPMENT: "http://127.0.0.1:3000/spotify-success",
  },
  LOOPBACK_HOST: "127.0.0.1",
  LOCALHOST_HOST: "localhost",
  /** Cookie used to hold PKCE code_verifier between authorize and token exchange */
  PKCE_COOKIE: "spotify_pkce_verifier",
  PKCE_STATE_COOKIE: "spotify_oauth_state",
  PKCE_COOKIE_MAX_AGE: 600, // 10 minutes
  PKCE_VERIFIER_LENGTH: 64,
  OAUTH_STATE_BYTES: 16,
  CODE_CHALLENGE_METHOD: "S256",
  RESPONSE_TYPE: "code",
  DEFAULT_TOKEN_TYPE: "Bearer",
  DEFAULT_EXPIRES_IN: 3600,
  /** Public metadata only — safe for shared CDN caches (short TTL) */
  NOW_PLAYING_CACHE_CONTROL: "public, s-maxage=10, stale-while-revalidate=30",
  GRANT_TYPE: {
    AUTHORIZATION_CODE: "authorization_code",
    REFRESH_TOKEN: "refresh_token",
  },
  HEADERS: {
    JSON: "application/json",
    FORM_URLENCODED: "application/x-www-form-urlencoded",
    CACHE_CONTROL: "Cache-Control",
    CONTENT_TYPE: "Content-Type",
    AUTHORIZATION: "Authorization",
    SET_COOKIE: "Set-Cookie",
  },
  COOKIE: {
    PATH: "/api/music",
    SAME_SITE: "lax",
  },
  QUERY: {
    CLIENT_ID: "client_id",
    RESPONSE_TYPE: "response_type",
    REDIRECT_URI: "redirect_uri",
    SCOPE: "scope",
    STATE: "state",
    CODE: "code",
    ERROR: "error",
    CODE_CHALLENGE: "code_challenge",
    CODE_CHALLENGE_METHOD: "code_challenge_method",
    SHOW_DIALOG: "show_dialog",
    ACCESS_DENIED: "access_denied",
    MESSAGE: "message",
  },
  SHOW_DIALOG_VALUE: "true",
  FETCH_CREDENTIALS: "same-origin",
  POLLING_INTERVALS: {
    ACTIVE: 10000, // 10 seconds when playing
    IDLE: 45000, // 45 seconds when not playing
  },
  RETRY_CONFIG: {
    MAX_RETRIES: 5,
    BASE_DELAY: 1000,
    MAX_DELAY: 30000,
  },
  UNKNOWN_TRACK: "Unknown track",
  UNKNOWN_ARTIST: "Unknown artist",
  UNKNOWN_EPISODE: "Unknown episode",
  PODCAST_FALLBACK_ARTIST: "Podcast",
  /** Joins multiple artist names on a Spotify track */
  ARTIST_SEPARATOR: ", ",
  /** Spotify `item.type` value for podcast episodes */
  ITEM_TYPE_EPISODE: "episode",
  /** Timeout for the Spotify token refresh request (ms) */
  TOKEN_REFRESH_TIMEOUT_MS: 8000,
  /** Refresh the access token this many minutes before it expires */
  TOKEN_EXPIRY_BUFFER_MINUTES: 5,
} as const;

/** Google OAuth for YouTube Music admin connect (no official live / history Data API) */
export const YOUTUBE_MUSIC_CONFIG = {
  AUTHORIZE_URL: "https://accounts.google.com/o/oauth2/v2/auth",
  TOKEN_URL: "https://oauth2.googleapis.com/token",
  SCOPES: ["https://www.googleapis.com/auth/youtube.readonly"],
  REDIRECT_URI: {
    PRODUCTION: `${(process.env.NEXT_PUBLIC_BASE_URL || "https://farukh.me").replace(/\/$/, "")}/youtube-music-success`,
    // PKCE cookies are host-bound — use loopback IP locally (same pattern as Spotify)
    DEVELOPMENT: "http://127.0.0.1:3000/youtube-music-success",
  },
  LOOPBACK_HOST: "127.0.0.1",
  LOCALHOST_HOST: "localhost",
  PKCE_COOKIE: "youtube_music_pkce_verifier",
  PKCE_STATE_COOKIE: "youtube_music_oauth_state",
  PKCE_COOKIE_MAX_AGE: 600,
  PKCE_VERIFIER_LENGTH: 64,
  OAUTH_STATE_BYTES: 16,
  CODE_CHALLENGE_METHOD: "S256",
  RESPONSE_TYPE: "code",
  ACCESS_TYPE: "offline",
  PROMPT: "consent",
  DEFAULT_TOKEN_TYPE: "Bearer",
  DEFAULT_EXPIRES_IN: 3600,
  GRANT_TYPE: {
    AUTHORIZATION_CODE: "authorization_code",
    REFRESH_TOKEN: "refresh_token",
  },
  HEADERS: {
    JSON: "application/json",
    FORM_URLENCODED: "application/x-www-form-urlencoded",
    CACHE_CONTROL: "Cache-Control",
    CONTENT_TYPE: "Content-Type",
    AUTHORIZATION: "Authorization",
    SET_COOKIE: "Set-Cookie",
  },
  COOKIE: {
    PATH: "/api/music",
    SAME_SITE: "lax" as const,
  },
  QUERY: {
    CLIENT_ID: "client_id",
    CLIENT_SECRET: "client_secret",
    REDIRECT_URI: "redirect_uri",
    RESPONSE_TYPE: "response_type",
    SCOPE: "scope",
    STATE: "state",
    CODE: "code",
    ERROR: "error",
    CODE_CHALLENGE: "code_challenge",
    CODE_CHALLENGE_METHOD: "code_challenge_method",
    ACCESS_TYPE: "access_type",
    PROMPT: "prompt",
    ACCESS_DENIED: "access_denied",
  },
  FETCH_CREDENTIALS: "same-origin" as const,
  /** Kept for client runtime slot shape; YTM has no now-playing detection. */
  POLLING_INTERVALS: {
    ACTIVE: 20000,
    IDLE: 60000,
  },
} as const;

/**
 * Apple Music / MusicKit on the Web.
 * Official Apple Music API has no visitor-facing live “now playing” feed —
 * public preview uses recently played + last-played persistence (same lesson as YouTube Music).
 */
export const APPLE_MUSIC_CONFIG = {
  API_BASE_URL: "https://api.music.apple.com/v1",
  RECENTLY_PLAYED_PATH: "/me/recent/played/tracks",
  RECENTLY_PLAYED_LIMIT: "1",
  MUSICKIT_SCRIPT_URL: "https://js-cdn.music.apple.com/musickit/v3/musickit.js",
  MUSICKIT_APP_BUILD: "1.0.0",
  JWT_ALGORITHM: "ES256",
  /** Max JWT lifetime Apple allows is ~6 months; keep shorter for rotation */
  DEVELOPER_TOKEN_TTL_SECONDS: 60 * 60 * 12,
  DEFAULT_TOKEN_TYPE: "Bearer",
  /** Stored refresh_token sentinel — Music User Tokens have no OAuth refresh grant */
  USER_TOKEN_SENTINEL: "musickit_user_token",
  DEFAULT_EXPIRES_IN: 60 * 60 * 24 * 180,
  NOW_PLAYING_CACHE_CONTROL: "public, s-maxage=15, stale-while-revalidate=45",
  FETCH_CREDENTIALS: "same-origin" as const,
  POLLING_INTERVALS: {
    ACTIVE: 20000,
    IDLE: 60000,
  },
  ALBUM_LABEL: "Apple Music",
  UNKNOWN_TRACK: "Unknown track",
  ARTWORK_SIZE: 300,
  ARTWORK_WIDTH_TOKEN: "{w}",
  ARTWORK_HEIGHT_TOKEN: "{h}",
  CATALOG_BASE_URL: "https://music.apple.com",
  SONG_PATH_PREFIX: "/song/",
  HEADERS: {
    JSON: "application/json",
    AUTHORIZATION: "Authorization",
    MUSIC_USER_TOKEN: "Music-User-Token",
    CONTENT_TYPE: "Content-Type",
    CACHE_CONTROL: "Cache-Control",
    SET_COOKIE: "Set-Cookie",
  },
} as const;

export const YOUTUBE_MUSIC_UI = {
  LOADING_PROCESSING: "Processing...",
  LOADING_EXCHANGING: "Exchanging authorization code for tokens...",
  ERROR_TITLE: "Error",
  TRY_AGAIN: "Try Again",
  GO_TO_ADMIN: "Back to Admin",
  SUCCESS_TITLE: "YouTube Music Connected!",
  TOKENS_SAVED_MESSAGE: "Your connection was saved securely on the server.",
  TOAST_CONNECTED_TITLE: "YouTube Music Connected!",
  TOAST_AUTH_FAILED_TITLE: "YouTube Music Error",
  TOAST_EXCHANGE_FAILED_TITLE: "Exchange Failed",
  TOAST_CONNECTION_ERROR_TITLE: "Connection Error",
  LAST_PLAYED_LABEL: "Recent on YouTube Music",
} as const;

export const APPLE_MUSIC_UI = {
  LAST_PLAYED_LABEL: "Recent on Apple Music",
} as const;

/**
 * Build a unified music API URL with the required service identifier.
 * Example: musicApiUrl("AUTH", "spotify") → "/api/music/auth?service=spotify"
 */
export function musicApiUrl(
  operation: keyof typeof API_ENDPOINTS.MUSIC,
  service:
    | (typeof DATABASE_CONFIG.MUSIC_SERVICES)[keyof typeof DATABASE_CONFIG.MUSIC_SERVICES]
    | typeof MUSIC_AGGREGATE_SERVICE,
): string {
  return `${API_ENDPOINTS.MUSIC[operation]}?${MUSIC_SERVICE_QUERY}=${encodeURIComponent(service)}`;
}

// Spotify URL / query param keys (e.g. callback params)
export const SPOTIFY_QUERY_KEYS = {
  SPOTIFY: "spotify",
  TOKEN: "token",
} as const;

// Spotify callback status values (from URL after OAuth)
export const SPOTIFY_STATUS = {
  SUCCESS: "success",
  ERROR: "error",
} as const;

// Spotify UI labels (for status notification and Spotify pages)
export const SPOTIFY_UI = {
  TITLE_CONNECTED: "✅ Spotify Connected!",
  TITLE_ERROR: "❌ Spotify Error",
  MESSAGE_CONNECTED: "Your Spotify account has been successfully connected!",
  LABEL_REFRESH_TOKEN: "Refresh Token:",
  INSTRUCTION_TOKEN: "Copy this token and add it to your .env.local file as",
  MESSAGE_ERROR: "There was an error connecting to Spotify. Please try again.",
  ENV_VAR_NAME: "SPOTIFY_REFRESH_TOKEN",
  // Success page
  LOADING_PROCESSING: "🔄 Processing...",
  LOADING_EXCHANGING: "Exchanging authorization code for tokens...",
  ERROR_TITLE: "❌ Error",
  TRY_AGAIN: "Try Again 🔄",
  GO_TO_HOME: "Go to Home",
  SUCCESS_TITLE: "🎉 Spotify Connected!",
  TOKENS_SAVED_MESSAGE:
    "Your tokens have been saved to the database and are now publicly accessible.",
  // Auth page
  AUTH_LOADING: "🔄 Loading...",
  AUTH_PLEASE_WAIT: "Please wait...",
  AUTH_TITLE: "🎵 Spotify Authorization",
  AUTH_ERROR_TITLE: "❌ Authorization Error",
  AUTH_TRY_AGAIN: "Try Again",
  AUTH_CLEAR_TOKEN: "Clear Token",
  AUTH_AUTHORIZE_BUTTON: "Authorize with Spotify",
  AUTH_INTRO:
    "To enable the Spotify Now Playing feature, you need to authorize this app to access your Spotify account.",
  AUTH_INTRO_DETAIL:
    "This will allow the app to see what you're currently playing on Spotify and display it in the header.",
  AUTH_REQUIRED_PERMISSIONS: "Required Permissions:",
  AUTH_ADMIN_NOTE: "Admin login is required. Tokens are stored only on the server.",
  AUTH_PERMISSION_CURRENTLY_PLAYING: "• See what you're currently playing",
  AUTH_PERMISSION_PLAYBACK_STATE: "• See your playback state",
  AUTH_PERMISSION_RECENTLY_PLAYED: "• See your recently played tracks",
  AUTH_AFTER_MESSAGE:
    "After authorization, tokens are stored only on the server. The about page shows public track metadata only.",
  TOAST_AUTH_FAILED_TITLE: "Spotify Auth Failed",
  TOAST_EXCHANGE_FAILED_TITLE: "Exchange Failed",
  TOAST_CONNECTION_ERROR_TITLE: "Connection Error",
  LAST_PLAYED_LABEL: "Last played",
  CURRENTLY_LISTENING_LABEL: "Currently listening",
} as const;

// Spotify auth error keys (URL param values)
export const SPOTIFY_AUTH_ERROR = {
  AUTH_FAILED: "auth_failed",
  NO_CODE: "no_code",
  TOKEN_EXCHANGE_FAILED: "token_exchange_failed",
} as const;

// --- messages ---
// Error Messages
export const ERROR_MESSAGES = {
  SPOTIFY: {
    NO_TOKEN: "Spotify token not available. Please connect to Spotify.",
    NO_AUTH_CODE: "No authorization code found",
    AUTH_FAILED: "Spotify authentication failed. Please try again.",
    AUTH_CANCELLED: "The Spotify authorization was cancelled or failed. Please try again.",
    NO_CODE_RECEIVED: "No authorization code received from Spotify. Please try again.",
    API_ERROR: "Failed to fetch Spotify data. Please try again.",
    TOKEN_EXPIRED: "Spotify token expired. Please reconnect.",
    CLIENT_ID_REQUIRED: "SPOTIFY_CLIENT_ID environment variable is required",
    CLIENT_SECRET_REQUIRED: "SPOTIFY_CLIENT_SECRET environment variable is required",
    ADMIN_REQUIRED: "Admin login required before connecting Spotify",
    ADMIN_REQUIRED_SHORT: "Admin login required",
    NO_ACTIVE_TOKEN: "No active Spotify token found",
    METHOD_NOT_ALLOWED: "Method not allowed",
    AUTH_CODE_REQUIRED: "Authorization code is required",
    MISSING_PKCE: "Missing PKCE verifier. Start again from /spotify-auth.",
    INVALID_OAUTH_STATE: "Invalid OAuth state",
    EXCHANGE_FAILED: "Failed to exchange authorization code",
    EXCHANGE_CODE_FAILED_PREFIX: "Failed to exchange code: ",
    TOKEN_EXCHANGE_FAILED_PREFIX: "Failed to exchange the authorization code: ",
    INVALID_TOKEN_RESPONSE: "Invalid token response from Spotify",
    SAVE_FAILED: "Failed to save Spotify token",
    SAVE_VIA_CLIENT_REMOVED:
      "Client token save is no longer supported. Connect via OAuth; use DELETE to disconnect.",
    DISCONNECT_FAILED: "Failed to disconnect Spotify",
    REFRESH_FAILED: "Failed to refresh token",
    PERSIST_REFRESH_FAILED: "Failed to persist refreshed token",
    FETCH_PLAYING_FAILED: "Failed to get current playing track from Spotify",
    DASHBOARD_REDIRECT_HINT:
      "Confirm redirect URI http://127.0.0.1:3000/spotify-success is saved in the Spotify Dashboard, then open http://127.0.0.1:3000/spotify-auth.",
  },
  YOUTUBE_MUSIC: {
    ADMIN_REQUIRED: "Admin login required before connecting YouTube Music",
    ADMIN_REQUIRED_SHORT: "Admin login required",
    NO_ACTIVE_TOKEN: "No active YouTube Music token found",
    METHOD_NOT_ALLOWED: "Method not allowed",
    AUTH_CODE_REQUIRED: "Authorization code is required",
    MISSING_PKCE: "Missing PKCE verifier. Start again from Connect YouTube Music.",
    INVALID_OAUTH_STATE: "Invalid OAuth state",
    EXCHANGE_FAILED: "Failed to exchange authorization code",
    EXCHANGE_CODE_FAILED_PREFIX: "Failed to exchange code: ",
    INVALID_TOKEN_RESPONSE: "Invalid token response from Google",
    SAVE_FAILED: "Failed to save YouTube Music token",
    DISCONNECT_FAILED: "Failed to disconnect YouTube Music",
    REFRESH_FAILED: "Failed to refresh token",
    PERSIST_REFRESH_FAILED: "Failed to persist refreshed token",
    API_ERROR: "Failed to fetch YouTube Music data. Please try again.",
    AUTH_CANCELLED: "YouTube Music authorization was cancelled or failed. Please try again.",
    NO_AUTH_CODE: "No authorization code found",
    AUTH_FAILED: "YouTube Music authentication failed. Please try again.",
    DASHBOARD_REDIRECT_HINT:
      "Confirm redirect URI http://127.0.0.1:3000/youtube-music-success is saved in Google Cloud Console, then reconnect from Admin.",
    CLIENT_ID_REQUIRED: "YOUTUBE_MUSIC_CLIENT_ID environment variable is required",
    CLIENT_SECRET_REQUIRED: "YOUTUBE_MUSIC_CLIENT_SECRET environment variable is required",
  },
  APPLE_MUSIC: {
    ADMIN_REQUIRED: "Admin login required before connecting Apple Music",
    ADMIN_REQUIRED_SHORT: "Admin login required",
    NO_ACTIVE_TOKEN: "No active Apple Music user token found",
    METHOD_NOT_ALLOWED: "Method not allowed",
    USER_TOKEN_REQUIRED: "Music user token is required",
    SAVE_FAILED: "Failed to save Apple Music token",
    DISCONNECT_FAILED: "Failed to disconnect Apple Music",
    REFRESH_FAILED: "Failed to validate Apple Music token",
    API_ERROR: "Failed to fetch Apple Music data. Please try again.",
    AUTH_FAILED: "Apple Music authorization failed. Please try again.",
    AUTH_CANCELLED: "Apple Music authorization was cancelled.",
    TEAM_ID_REQUIRED: "MUSIC_KIT_TEAM_ID environment variable is required",
    KEY_ID_REQUIRED: "MUSIC_KIT_KEY_ID environment variable is required",
    PRIVATE_KEY_REQUIRED: "MUSIC_KIT_PRIVATE_KEY environment variable is required",
    MUSIC_KIT_ID_REQUIRED: "MUSIC_KIT_ID environment variable is required",
    DEVELOPER_TOKEN_FAILED: "Failed to create MusicKit developer token",
    SCRIPT_LOAD_FAILED: "Failed to load MusicKit JS",
  },
  DATABASE: {
    CONNECTION_FAILED: "Failed to connect to database.",
    SAVE_FAILED: "Failed to save data to database.",
    FETCH_FAILED: "Failed to fetch data from database.",
    MONGODB_URI_REQUIRED: "MONGODB_URI environment variable is required",
  },
  MUSIC: {
    METHOD_NOT_ALLOWED: "Method not allowed",
    INVALID_SERVICE:
      "Invalid music service. Use service=spotify|youtube_music|apple_music (or all for public now-playing).",
  },
  GENERAL: {
    NETWORK_ERROR: "Network error. Please check your connection.",
    UNKNOWN_ERROR: "An unexpected error occurred.",
    UNAUTHORIZED: "You are not authorized to perform this action.",
    HTTPS_REQUIRED: "Sensitive authentication requires an HTTPS redirect URI.",
    CSRF_ORIGIN_MISMATCH: "Cross-origin state-changing request rejected.",
    AUTH_SECRET_REQUIRED: "AUTH_SECRET must be set in production to sign admin sessions.",
    TOKEN_ENCRYPTION_KEY_REQUIRED: "TOKEN_ENCRYPTION_KEY must be set in production to encrypt OAuth tokens at rest.",
    TOKEN_ENCRYPTION_KEY_DEV_FALLBACK:
      "TOKEN_ENCRYPTION_KEY is not set; using a fallback secret (development only).",
    AUTH_SECRET_DEV_FALLBACK: "AUTH_SECRET is not set; using ADMIN_PASSWORD as signing secret (development only).",
    AUTH_SECRET_NOT_CONFIGURED: "Admin authentication secret is not configured",
    RATE_LIMIT_DOCUMENT_MISSING: "Rate limit document missing after upsert",
  },
  SYNCAPP: {
    /** Non-OK response from a SyncApp request (`scope` names the endpoint group). */
    REQUEST_FAILED: (scope: string, status: number) => `SyncApp ${scope} failed: ${status}`,
  },
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  SPOTIFY: {
    CONNECTED: "Spotify connected successfully!",
    CONNECTED_TOAST_TITLE: "Spotify Connected!",
    TOKENS_SAVED_TOAST: "Your Spotify connection was saved securely on the server.",
    TOKEN_SAVED: "Spotify token saved to database.",
    TOKEN_REFRESHED: "Spotify token refreshed successfully.",
    DISCONNECTED: "Spotify disconnected",
    IS_CONNECTED: "Spotify is connected",
    NOT_CONNECTED: "Spotify is not connected",
    REFRESHED: "Token refreshed successfully",
  },
  YOUTUBE_MUSIC: {
    CONNECTED: "YouTube Music connected successfully!",
    DISCONNECTED: "YouTube Music disconnected",
    IS_CONNECTED: "YouTube Music is connected",
    NOT_CONNECTED: "YouTube Music is not connected",
    REFRESHED: "Token refreshed successfully",
  },
  APPLE_MUSIC: {
    CONNECTED: "Apple Music connected successfully!",
    DISCONNECTED: "Apple Music disconnected",
    IS_CONNECTED: "Apple Music is connected",
    NOT_CONNECTED: "Apple Music is not connected",
    REFRESHED: "Apple Music connection revalidated",
  },
  DATABASE: {
    SAVED: "Data saved successfully.",
    UPDATED: "Data updated successfully.",
  },
} as const;

/**
 * Console log / warn / error message strings for music integrations.
 * Keep dynamic parts as functions so call sites stay type-safe.
 */
export const LOG_MESSAGES = {
  RATE_LIMIT: {
    SHARED_STORE_UNAVAILABLE: "Shared rate limit store unavailable; falling back to per-instance limiter:",
  },
  MUSIC_API: {
    APPLE_AUTH_ERROR: "Apple Music auth (developer token) error:",
    APPLE_EXCHANGE_ERROR: "Error storing Apple Music user token:",
    APPLE_GET_TOKEN_ERROR: "Error getting Apple Music connection status:",
    APPLE_REFRESH_ERROR: "Error revalidating Apple Music token:",
    APPLE_DISCONNECT_ERROR: "Error disconnecting Apple Music:",
    PRIORITY_PUBLIC_NOW_PLAYING_ERROR: "Error getting priority public now playing:",
    publicNowPlayingError: (service: string) => `Error getting public now playing (${service}):`,
  },
  OAUTH_LIFECYCLE: {
    authError: (serviceName: string) => `${serviceName} auth error:`,
    tokenExchangeFailed: (serviceName: string) => `${serviceName} token exchange failed:`,
    tokenExchangeError: (serviceName: string) => `Error in ${serviceName} token exchange:`,
    getTokenError: (serviceName: string) => `Error getting ${serviceName} connection status:`,
    refreshError: (serviceName: string) => `Error refreshing ${serviceName} token:`,
    disconnectError: (serviceName: string) => `Error disconnecting ${serviceName}:`,
  },
  PUBLIC_CLIENT: {
    PRIORITY_LABEL: "music priority",
    fetchError: (label: string) => `Error fetching public ${label} data:`,
  },
  APPLE_MUSIC: {
    DEVELOPER_TOKEN_SIGN_FAILED: "Failed to sign MusicKit developer token:",
    RECENTLY_PLAYED_UNAVAILABLE: "Apple Music recently played unavailable:",
    PUBLIC_NOW_PLAYING_FAILED: "Apple Music public now-playing fetch failed:",
  },
  YOUTUBE_MUSIC: {
    REFRESH_TOKEN_FAILED: "Failed to refresh YouTube Music token:",
    REFRESH_TOKEN_ERROR: "Error refreshing YouTube Music token:",
  },
  SPOTIFY: {
    PERSIST_REFRESH_FAILED: "Failed to persist refreshed Spotify token:",
    CURRENTLY_PLAYING_UNAVAILABLE: "Spotify currently-playing unavailable:",
    REFRESH_FAILED: "Failed to refresh Spotify token:",
    REFRESH_ERROR: "Error refreshing Spotify token:",
    ACCESS_RESTRICTED_PATTERN: /premium subscription required|player command failed|restriction/i,
  },
  HOOKS: {
    SPOTIFY_CHECK_AUTH: "Error checking Spotify auth status:",
    SPOTIFY_DISCONNECT: "Error disconnecting Spotify:",
    SPOTIFY_REFRESH: "Error refreshing Spotify token:",
    YOUTUBE_CHECK_AUTH: "Error checking YouTube Music auth status:",
    YOUTUBE_DISCONNECT: "Error disconnecting YouTube Music:",
    YOUTUBE_REFRESH: "Error refreshing YouTube Music token:",
    APPLE_CHECK_AUTH: "Error checking Apple Music auth status:",
    APPLE_CONNECT: "Error connecting Apple Music:",
    APPLE_DISCONNECT: "Error disconnecting Apple Music:",
    APPLE_REFRESH: "Error refreshing Apple Music token:",
  },
  DATABASE: {
    MONGODB_CONNECTION_FAILED: "❌ MongoDB connection failed:",
    saveTokenError: (service: string) => `Error saving ${service} token:`,
    MIGRATE_SPOTIFY_START: "🔄 Migrating Spotify token from legacy credentials collection...",
    MIGRATE_SPOTIFY_SAVE_FAILED: "Failed to migrate Spotify token to service credentials:",
    MIGRATE_SPOTIFY_DONE: "✅ Spotify token migrated to shared service credentials",
    MIGRATE_SPOTIFY_ERROR: "Error migrating Spotify token from legacy collection:",
    SPOTIFY_CONNECTION_STATUS_ERROR: "Error checking Spotify connection status:",
    TOKEN_ABOUT_TO_EXPIRE: "🔄 Token is about to expire, refreshing...",
    TOKEN_REFRESHED: "✅ Token refreshed successfully",
    TOKEN_EXPIRED_REFRESH_FAILED: "❌ Token expired and refresh failed",
    TOKEN_REFRESH_FAILED_USING_EXISTING: "❌ Failed to refresh token, using existing token",
    GET_SPOTIFY_TOKEN_ERROR: "Error getting Spotify token:",
    BOOTSTRAP_SPOTIFY_REFRESH: "🔄 Bootstrapping Spotify token from SPOTIFY_REFRESH_TOKEN...",
    UPDATE_SPOTIFY_TOKEN_ERROR: "Error updating Spotify token:",
    DEACTIVATE_SPOTIFY_TOKEN_ERROR: "Error deactivating Spotify token:",
    saveLastPlayedError: (service: string) => `Error saving ${service} last played:`,
    fetchLastPlayedError: (service: string) => `Error fetching ${service} last played:`,
    clearLastPlayedError: (service: string) => `Error clearing ${service} last played:`,
    NEWEST_LAST_PLAYED_ERROR: "Error fetching newest music last-played:",
    MIGRATE_YOUTUBE_START: "🔄 Migrating YouTube Music token into shared service credentials...",
    MIGRATE_YOUTUBE_SAVE_FAILED: "Failed to migrate YouTube Music token:",
    MIGRATE_YOUTUBE_DONE: "✅ YouTube Music token migrated to shared service credentials",
    MIGRATE_YOUTUBE_ERROR: "Error migrating YouTube Music token from legacy collection:",
    GET_YOUTUBE_TOKEN_ERROR: "Error fetching YouTube Music token:",
    YOUTUBE_CONNECTION_STATUS_ERROR: "Error checking YouTube Music connection status:",
    UPDATE_YOUTUBE_TOKEN_ERROR: "Error updating YouTube Music token:",
    DEACTIVATE_YOUTUBE_TOKEN_ERROR: "Error deactivating YouTube Music token:",
    GET_APPLE_TOKEN_ERROR: "Error fetching Apple Music token:",
    APPLE_CONNECTION_STATUS_ERROR: "Error checking Apple Music connection status:",
    UPDATE_APPLE_TOKEN_ERROR: "Error updating Apple Music token:",
    DEACTIVATE_APPLE_TOKEN_ERROR: "Error deactivating Apple Music token:",
  },
} as const;

// --- server utils ---
/** Values used by `src/utils/server-utils.ts` */
export const SERVER_UTILS_CONFIG = {
  DEFAULT_SUCCESS_MESSAGE: "Success",
  ERROR_CODES: {
    API: "API_ERROR",
    UNKNOWN: "UNKNOWN_ERROR",
  },
  NODE_ENV_PRODUCTION: "production",
  ENV_VARS: {
    NODE_ENV: "NODE_ENV",
    SPOTIFY_CLIENT_ID: "SPOTIFY_CLIENT_ID",
    SPOTIFY_CLIENT_SECRET: "SPOTIFY_CLIENT_SECRET",
    SPOTIFY_REDIRECT_URI: "SPOTIFY_REDIRECT_URI",
    MONGODB_URI: "MONGODB_URI",
    TOKEN_ENCRYPTION_KEY: "TOKEN_ENCRYPTION_KEY",
    AUTH_SECRET: "AUTH_SECRET",
    ADMIN_PASSWORD: "ADMIN_PASSWORD",
  },
  CRYPTO: {
    HASH_ALGORITHM: "sha256",
    BASE64URL_ENCODING: "base64url",
    HEX_ENCODING: "hex",
    CIPHER_ALGORITHM: "aes-256-gcm",
    CIPHER_VERSION_PREFIX: "v1:",
    CIPHER_IV_BYTES: 12,
    CIPHER_TAG_BYTES: 16,
    CIPHER_KEY_BYTES: 32,
    TOKEN_KEY_SALT: "farukhportfolio-oauth-token-aes256gcm-v1",
  },
  MS_PER_MINUTE: 60 * 1000,
} as const;

// --- rendered blog HTML / SVG ---
/** Mermaid SVG sanitization (`sanitizeSvg` in `src/utils/utils.ts`) */
export const SVG_SANITIZE_CONFIG = {
  DOM_PARSE_MIME_TYPE: "text/html",
  ROOT_TAG: "svg",
  ROOT_OPEN_MARKER: "<svg",
  SCRIPT_TAG: "script",
  /** Attribute names starting with this prefix (e.g. `onload`) are removed */
  EVENT_ATTRIBUTE_PREFIX: "on",
  JAVASCRIPT_PROTOCOL: "javascript:",
} as const;

/** SyncApp HTML → React rendering helpers (`src/utils/utils.ts`) */
export const SYNCAPP_HTML_CONFIG = {
  LINE_BREAK_TAG: "br",
  IMAGE_TAG: "img",
  /** Table cell attributes kept when they hold digits only */
  TABLE_SPAN_ATTRIBUTES: ["colspan", "rowspan"] as const,
  DIGITS_PATTERN: /^\d+$/,
  /** URL prefixes treated as same-site relative links */
  RELATIVE_URL_PREFIXES: ["/", "#"] as const,
  SAFE_URL_PROTOCOLS: new Set<string>(["http:", "https:", "mailto:"]),
  /** Wildcard host prefix in `NEXT_IMAGE_REMOTE_PATTERNS` (e.g. `*.example.com`) */
  NEXT_IMAGE_WILDCARD_PREFIX: "*.",
  SLUG: {
    AMPERSAND_PATTERN: /&/g,
    AMPERSAND_REPLACEMENT: " and ",
    SEPARATOR: "-",
    DUPLICATE_SEPARATOR_PATTERN: /--+/g,
  },
} as const;

// --- app-ui ---
// Application Configuration
export const APP_CONFIG = {
  NAME: "Farukh Saifi Portfolio",
  VERSION: "2.3.0",
  BASE_URL: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
  ENVIRONMENT: process.env.NODE_ENV === "production" ? "production" : "development",
  IS_PRODUCTION: process.env.NODE_ENV === "production",
} as const;

/** Default GTM Web container for farukh.me (public client ID; override via env) */
export const GTM_CONTAINER_ID = "GTM-TZ7SLTFP" as const;

/** Google Tag Manager + GA4 Google tag + Search Console (set in Vercel / .env.production) */
export const ANALYTICS = {
  /** GTM container ID */
  GTM_ID: process.env.NEXT_PUBLIC_GTM_ID || GTM_CONTAINER_ID,
  /** GA4 Measurement ID (G-XXXXXXXX) — SSR Google tag so Tag Assistant / gtag() work */
  GA_MEASUREMENT_ID: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "",
  /** Search Console HTML-tag verification content value */
  GOOGLE_SITE_VERIFICATION: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? "",
} as const;

// UI Configuration
export const UI_CONFIG = {
  ANIMATION_DURATION: 300,
  DEBOUNCE_DELAY: 500,
  LOADING_TIMEOUT: 10000,
  TOAST_DURATION: 5000,
} as const;
// Deprecated — Spotify tokens must never be stored in the browser.
// Kept only so old keys can be cleared if found.
export const STORAGE_KEYS = {
  SPOTIFY_REFRESH_TOKEN: "spotify_refresh_token",
  SPOTIFY_ACCESS_TOKEN: "spotify_access_token",
  SPOTIFY_TOKEN_EXPIRY: "spotify_access_token_expiry",
} as const;
/**
 * Paths that require RouteGuard password auth.
 * Keep in sync with `protectedRoutes` in once-ui.config.ts.
 * Public: home, about, blog, work, gallery, etc.
 */
export const AUTH_REQUIRED_ROUTE_PREFIXES = [
  ROUTES.ADMIN,
  ROUTES.SPOTIFY_AUTH,
  ROUTES.SPOTIFY_SUCCESS,
  ROUTES.YOUTUBE_MUSIC_SUCCESS,
] as const;

export const ROUTE_GUARD_UI = {
  PASSWORD_PROTECTED: "This page is password protected",
  PASSWORD_LABEL: "Password",
  SUBMIT: "Submit",
  INCORRECT_PASSWORD: "Incorrect password",
} as const;

/** True when pathname is exactly an auth-required prefix or a nested path under one. */
export function isAuthRequiredPath(pathname: string): boolean {
  return AUTH_REQUIRED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

// Admin dashboard UI
export const ADMIN_UI = {
  TITLE: "Admin",
  SUBTITLE: "Manage connected services for this site.",
  SIGN_OUT: "Sign out",
  SESSION_LABEL: "Signed in as",
  COMING_SOON: "Coming soon",
  COMING_SOON_DETAIL: "This service is not wired up yet. Enable it in the admin service registry.",
  SPOTIFY: {
    HEADING: "Spotify",
    CONNECTION: "Connection",
    CONNECTED: "Connected",
    NOT_CONNECTED: "Not connected",
    CONNECT: "Connect Spotify",
    REFRESH: "Refresh token",
    DISCONNECT: "Disconnect",
    PREVIEW: "Public preview",
    LIVE: "Now playing",
    LAST_PLAYED: "Last played",
    NO_TRACK: "No track to show yet. Connect Spotify and play a song.",
    ACTION_ERROR: "Action failed. Try again.",
    REFRESHED: "Token refreshed on the server.",
    DISCONNECTED: "Spotify disconnected.",
  },
  YOUTUBE_MUSIC: {
    HEADING: "YouTube Music",
    CONNECTION: "Connection",
    CONNECTED: "Connected",
    NOT_CONNECTED: "Not connected",
    CONNECT: "Connect YouTube Music",
    REFRESH: "Refresh token",
    DISCONNECT: "Disconnect",
    PREVIEW: "Public preview",
    LIVE: "Now playing",
    LAST_PLAYED: "Last played",
    NO_TRACK: "No track preview — playback detection is not available for YouTube Music.",
    ACTION_ERROR: "Action failed. Try again.",
    REFRESHED: "Token refreshed on the server.",
    DISCONNECTED: "YouTube Music disconnected.",
    API_NOTE:
      "OAuth credentials are stored for future use. Official APIs do not expose YouTube Music now-playing or listen history.",
  },
  APPLE_MUSIC: {
    HEADING: "Apple Music",
    CONNECTION: "Connection",
    CONNECTED: "Connected",
    NOT_CONNECTED: "Not connected",
    CONNECT: "Connect Apple Music",
    REFRESH: "Refresh",
    DISCONNECT: "Disconnect",
    PREVIEW: "Public preview",
    LIVE: "Recently played",
    LAST_PLAYED: "Recent / last played",
    NO_TRACK: "No track to show yet. Connect Apple Music and play something.",
    ACTION_ERROR: "Action failed. Try again.",
    REFRESHED: "Connection revalidated on the server.",
    DISCONNECTED: "Apple Music disconnected.",
    API_NOTE:
      "Apple Music API has no official live “now playing” feed for this site. Preview uses recently played + last-played metadata.",
  },
} as const;

/** Admin panel async action keys (loading state discriminators) */
export const ADMIN_ACTION_KEYS = {
  CONNECT: "connect",
  REFRESH: "refresh",
  DISCONNECT: "disconnect",
} as const;
