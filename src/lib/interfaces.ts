import type { MDX_CONTENT_PATHS } from "@/lib/constants";
import type { IconName } from "@once-ui-system/core";
import type { ComponentType, CSSProperties, ReactNode } from "react";

export interface SimplifiedTrack {
  title: string;
  artist: string;
  album: string;
  imageUrl: string;
  songUrl: string;
}

/**
 * Shared last-played / public display service id
 * (`music_last_played.service` and About NowPlaying source).
 */
export type SharedLastPlayedServiceId = "spotify" | "youtube_music" | "apple_music";

export interface NowPlayingPayload {
  isPlaying: boolean;
  /** True when the track is the persisted last-played fallback (not live playback) */
  isLastPlayed: boolean;
  track: SimplifiedTrack | null;
  /** ISO play / fetch time for public freshness window (never secrets) */
  playedAt?: string;
}

export interface PublicNowPlayingPayload extends NowPlayingPayload {
  timestamp: string;
  /** Which music service produced this public payload (priority aggregate) */
  source?: SharedLastPlayedServiceId;
}

/** Shared last-played row in `music_last_played` (Spotify / YouTube Music / Apple Music). */
export interface MusicLastPlayed {
  user_id: number;
  service: SharedLastPlayedServiceId;
  /** YouTube videoId, Apple Music trackId, or optional Spotify track id */
  externalId?: string;
  title: string;
  artist: string;
  album: string;
  imageUrl: string;
  songUrl: string;
  playedAt: Date;
}

export type CurrentlyPlayingResult =
  | { ok: true; payload: NowPlayingPayload }
  | { ok: false; status: number; error: string };

export interface AdminSession {
  id: string;
  email: string;
  name?: string;
  role?: string;
  isAuthenticated: boolean;
}

// Database Types
/** Music OAuth service id (nested field on the unified credentials document) */
export type MusicServiceId = "spotify" | "youtube_music" | "apple_music";

/** Per-service token nested under UnifiedMusicCredentials */
export interface MusicServiceToken {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  is_active: boolean;
  last_updated: Date;
}

/**
 * Single Mongo document for all music OAuth tokens
 * (`spotify_credentials` / SERVICE_CREDENTIALS).
 */
export interface UnifiedMusicCredentials {
  user_id: number;
  spotify?: MusicServiceToken;
  youtube_music?: MusicServiceToken;
  apple_music?: MusicServiceToken;
  last_updated: Date;
}

/**
 * Flat token view returned by databaseService / OAuth lifecycle.
 * Derived from a nested field on UnifiedMusicCredentials.
 */
export interface ServiceCredential extends MusicServiceToken {
  user_id: number;
  service: MusicServiceId;
}

export type SpotifyCredential = ServiceCredential;
export type YoutubeMusicCredential = ServiceCredential;
export type AppleMusicCredential = ServiceCredential;

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Hook Types
export interface UseNowPlayingReturn {
  payload: NowPlayingPayload | null;
  loading: boolean;
  error: string | null;
  refetch?: () => Promise<void>;
}

// Error Types
export interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: Date;
}

/** Whitelisted public now-playing shape — never includes credentials */
export interface SafePublicNowPlaying {
  isPlaying: boolean;
  isLastPlayed: boolean;
  playedAt: string;
  timestamp: string;
  track: {
    title: string;
    artist: string;
    album: string;
    imageUrl: string;
    songUrl: string;
  } | null;
  /** Present on priority aggregate responses */
  source?: SharedLastPlayedServiceId;
}

/** In-memory rate-limit bucket for public now-playing endpoints */
export interface PublicNowPlayingRateBucket {
  count: number;
  resetAt: number;
}

/** Shared client snapshot for public now-playing subscribers */
export interface PublicNowPlayingSnapshot {
  payload: NowPlayingPayload | null;
  loading: boolean;
  error: string | null;
  /** Set when subscribed to the priority aggregate (`service=all`) */
  source?: SharedLastPlayedServiceId | null;
}

export type PublicNowPlayingListener = (snapshot: PublicNowPlayingSnapshot) => void;

/** About NowPlaying display source (matches SharedLastPlayedServiceId) */
export type MusicDisplaySource = SharedLastPlayedServiceId;

export interface OAuthTokenRefreshResult {
  access_token: string;
  expires_in: number;
  token_type: string;
  refresh_token?: string;
}

export type CookieSameSite = "lax" | "strict" | "none";
export type OAuthTokenAuthMode = "basic" | "body_secret";

/** Shared Spotify / YouTube Music OAuth route lifecycle configuration */
export interface MusicOAuthLifecycleConfig {
  /** Display name for logs ("Spotify", "YouTube Music") */
  serviceName: string;
  musicServiceId: MusicServiceId;
  authorizeUrl: string;
  tokenUrl: string;
  scopes: readonly string[];
  responseType: string;
  codeChallengeMethod: string;
  pkceCookie: string;
  pkceStateCookie: string;
  pkceCookieMaxAge: number;
  cookiePath: string;
  cookieSameSite: CookieSameSite;
  defaultExpiresIn: number;
  defaultTokenType: string;
  grantTypeAuthorizationCode: string;
  headers: {
    contentType: string;
    formUrlEncoded: string;
    authorization: string;
    setCookie: string;
  };
  query: {
    clientId: string;
    clientSecret?: string;
    responseType: string;
    redirectUri: string;
    scope: string;
    state: string;
    codeChallenge: string;
    codeChallengeMethod: string;
  };
  /** Extra authorize query params (e.g. Google access_type / prompt) */
  authQueryExtras?: Record<string, string>;
  /** Spotify uses Basic; Google puts secret in the body */
  tokenAuth: OAuthTokenAuthMode;
  /** Optional localhost → 127.0.0.1 bounce so PKCE cookies match redirect host */
  localhostHost?: string;
  loopbackHost?: string;
  /** When true, reuse stored refresh_token if provider omits one (Google re-consent) */
  allowMissingRefreshToken?: boolean;
  /** Spotify legacy: reject POST on disconnect route with this message */
  rejectPostDisconnectMessage?: string;
  getClientId: () => string;
  getClientSecret: () => string;
  getRedirectUri: () => string;
  generatePkce: () => { verifier: string; challenge: string; state: string };
  saveToken: (data: Omit<ServiceCredential, "last_updated" | "service">) => Promise<ApiResponse<ServiceCredential>>;
  getToken: () => Promise<ApiResponse<ServiceCredential>>;
  isConnected: () => Promise<boolean>;
  updateToken: (update: OAuthTokenRefreshResult) => Promise<ApiResponse>;
  deactivateToken: () => Promise<ApiResponse>;
  refreshAccessToken: (refreshToken: string) => Promise<OAuthTokenRefreshResult | null>;
  errors: {
    methodNotAllowed: string;
    adminRequired: string;
    adminRequiredShort: string;
    authCodeRequired: string;
    missingPkce: string;
    invalidOauthState: string;
    exchangeFailed: string;
    invalidTokenResponse: string;
    saveFailed: string;
    noActiveToken: string;
    refreshFailed: string;
    persistRefreshFailed: string;
    disconnectFailed: string;
  };
  success: {
    connected: string;
    disconnected: string;
    isConnected: string;
    notConnected: string;
    refreshed: string;
  };
}

/** Minimal MusicKit JS surface used by admin Connect */
export interface MusicKitInstance {
  authorize: () => Promise<string>;
}

export interface MusicKitGlobal {
  configure: (options: { developerToken: string; app: { name: string; build?: string } }) => Promise<MusicKitInstance>;
  getInstance: () => MusicKitInstance;
}

/** Client-side admin session user (subset of AdminSession) */
export interface AdminSessionUser {
  id?: string;
  email?: string;
  name?: string;
  role?: string;
}

/** Admin dashboard tab ids (URL ?tab= values) */
export type AdminServiceId = "spotify" | "youtube-music" | "apple-music";

export interface AdminServiceDefinition {
  id: AdminServiceId;
  label: string;
  /** When false, tab is visible but connection actions stay disabled */
  enabled: boolean;
  Panel: ComponentType;
}

// Blog Types
/** One of the `MDX_CONTENT_PATHS` directory segment lists (blog posts or work projects). */
export type MdxContentPath = (typeof MDX_CONTENT_PATHS)[keyof typeof MDX_CONTENT_PATHS];

export interface PostTeamMember {
  name: string;
  role: string;
  avatar: string;
  linkedIn: string;
}

/** Normalized frontmatter / SyncApp metadata shared by blog posts and work projects. */
export interface PostMetadata {
  title: string;
  subtitle?: string;
  publishedAt: string;
  summary: string;
  image?: string;
  images: string[];
  tag?: string;
  team: PostTeamMember[];
  link?: string;
}

/** List row: metadata only. Post bodies are loaded on the post page. */
export interface BlogPostSummary {
  metadata: PostMetadata;
  slug: string;
  source: "local" | "syncapp";
}

export interface BlogPost extends BlogPostSummary {
  content: string;
}

/** Post shape returned by the SyncApp API. */
export interface SyncAppPost {
  title: string;
  slug: string;
  status?: string;
  content_markdown?: string;
  tags?: string[];
  cover_image?: string;
  meta_description?: string;
  createdAt?: string | Date;
  created_at?: string | Date;
  is_published_anywhere?: boolean;
}

export interface SyncAppListResponse {
  success: boolean;
  data: SyncAppPost[];
  pagination?: { totalPages: number };
}

export interface SyncAppCachedToken {
  token: string;
  expiresAt: number;
}

export interface BlogPostCardProps {
  post: BlogPostSummary;
  thumbnail: boolean;
  direction?: "row" | "column";
  index?: number;
  priority?: boolean;
}

export interface BlogPostsProps {
  range?: [number] | [number, number];
  columns?: "1" | "2" | "3";
  thumbnail?: boolean;
  direction?: "row" | "column";
  exclude?: string[];
}

export type BlogPostContentProps = Pick<BlogPost, "content" | "source">;

export interface MermaidDiagramProps {
  chart: string;
}

export type MermaidRenderTask<T> = () => Promise<T>;

export interface ShareSectionProps {
  title: string;
  url: string;
}

/** Props for the lazy-loaded blog/card media wrapper (`LazyMedia`). */
export interface LazyMediaProps {
  src: string;
  alt: string;
  priority?: boolean;
  sizes?: string;
  aspectRatio?: string;
  rootMargin?: string;
}

export interface SocialSharePlatform {
  name: string;
  icon: IconName;
  label: string;
  generateUrl: (title: string, url: string) => string;
}

// Rate Limiting & Auth
export interface RateLimitBucket {
  count: number;
  resetAt: number;
}

/** Result of a fixed-window rate-limit check (shared store or in-memory fallback). */
export type RateLimitResult = { allowed: true } | { allowed: false; retryAfterSeconds: number };

/** Minimal shape of a MongoDB driver error, used to read its numeric `code`. */
export interface MongoErrorLike {
  code?: unknown;
}

/** MongoDB document in the `rate_limits` collection (`_id` is `scope:clientKey`). */
export interface SharedRateLimitDocument {
  _id: string;
  count: number;
  resetAt: Date;
  expiresAt: Date;
}

// Toast Notifications
export type ToastType = "success" | "error" | "warning" | "info";

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface ToastProps {
  toast: Toast;
  onRemove: (id: string) => void;
}

// SEO Metadata
export interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  image: string;
  type?: "website" | "article";
  publishedTime?: string;
  author?: {
    name: string;
    url?: string;
  };
  keywords?: string[];
}

// Component Props
export interface ProjectsProps {
  range?: [number, number?];
  exclude?: string[];
}

export interface TableOfContentsProps {
  structure: {
    title: string;
    display: boolean;
    items: string[];
  }[];
  about: {
    tableOfContent: {
      display: boolean;
      subItems: boolean;
    };
  };
}

export interface RouteGuardProps {
  children: ReactNode;
}

export interface ProjectCardProps {
  href: string;
  priority?: boolean;
  images: string[];
  title: string;
  content: string;
  description: string;
  link: string;
  index?: number;
}

export interface MarqueeTextCSSProps {
  children: string;
  maxWidth?: number;
  speed?: number;
  pauseOnHover?: boolean;
  className?: string;
  style?: CSSProperties;
}

// Content Page Configurations
/**
 * Base interface for page configuration with common properties.
 */
export interface BasePageConfig {
  /** Route path for the page (e.g. "/about", "/blog") */
  path: `/${string}`;
  /** Label for navigation or display */
  label: string;
  /** Title of the page */
  title: string;
  /** Description for SEO and metadata */
  description: string;
  /** OG Image should be put inside `public/images` folder */
  image?: `/images/${string}` | string;
}

/**
 * Home page configuration.
 */
export interface Home extends BasePageConfig {
  /** The image to be displayed in metadata
   *
   * The image needs to be put inside `/public/images/` directory
   */
  image: `/images/${string}` | string;
  /** The headline of the home page */
  headline: ReactNode;
  /** Featured badge, which appears above the headline */
  featured: {
    display: boolean;
    title: ReactNode;
    href: string;
  };
  /** The sub text which appears below the headline */
  subline: ReactNode;
}

/**
 * About page configuration.
 * @description Configuration for the About page, including sections for table of contents, avatar, calendar, introduction, work experience, studies, and technical skills.
 */
export interface About extends BasePageConfig {
  /** Table of contents configuration */
  tableOfContent: {
    /** Whether to display the table of contents */
    display: boolean;
    /** Whether to show sub-items in the table of contents */
    subItems: boolean;
  };
  /** Avatar section configuration */
  avatar: {
    /** Whether to display the avatar */
    display: boolean;
  };
  /** Calendar section configuration */
  calendar: {
    /** Whether to display the calendar */
    display: boolean;
    /** Link to the calendar */
    link: string;
  };
  /** Introduction section */
  intro: {
    /** Whether to display the introduction */
    display: boolean;
    /** Title of the introduction section */
    title: string;
    /** Description of the introduction section */
    description: ReactNode;
  };
  /** Work experience section */
  work: {
    /** Whether to display work experience */
    display: boolean;
    /** Title for the work experience section */
    title: string;
    /** List of work experiences */
    experiences: Array<{
      /** Company name */
      company: string;
      /** Timeframe of employment */
      timeframe: string;
      /** Role or job title */
      role: string;
      /** Achievements at the company */
      achievements: ReactNode[];
      /** Images related to the experience */
      images?: Array<{
        /** Image source path */
        src: string;
        /** Image alt text */
        alt: string;
        /** Image width ratio */
        width: number;
        /** Image height ratio */
        height: number;
      }>;
    }>;
  };
  /** Studies/education section */
  studies: {
    /** Whether to display studies section */
    display: boolean;
    /** Title for the studies section */
    title: string;
    /** List of institutions attended */
    institutions: Array<{
      /** Institution name */
      name: string;
      /** Description of studies */
      description: ReactNode;
    }>;
  };
  /** Technical skills section */
  technical: {
    /** Whether to display technical skills section */
    display: boolean;
    /** Title for the technical skills section */
    title: string;
    /** List of technical skills */
    skills: Array<{
      /** Skill title */
      title: string;
      /** Skill description */
      description?: ReactNode;
      /** Skill tags */
      tags?: Array<{
        name: string;
        icon?: IconName;
      }>;
      /** Images related to the skill */
      images?: Array<{
        /** Image source path */
        src: string;
        /** Image alt text */
        alt: string;
        /** Image width ratio */
        width: number;
        /** Image height ratio */
        height: number;
      }>;
    }>;
  };
}

/**
 * Blog page configuration.
 * @description Configuration for the Blog page, including metadata and navigation label.
 */
export interface Blog extends BasePageConfig {}

/**
 * Work/projects page configuration.
 * @description Configuration for the Work/Projects page, including metadata and navigation label.
 */
export interface Work extends BasePageConfig {}

/**
 * Gallery page configuration.
 * @description Configuration for the Gallery page, including metadata, navigation label, and image list.
 */
export interface Gallery extends BasePageConfig {
  /** List of images in the gallery */
  images: Array<{
    /** Image source path */
    src: string;
    /** Image alt text */
    alt: string;
    /** Image orientation */
    orientation: "horizontal" | "vertical";
  }>;
}

// Global & Module Augmentations
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
    MusicKit?: MusicKitGlobal;
  }
}

declare module "@once-ui-system/core" {
  interface IconLibraryOverrides {
    [key: string]: true;
  }
}
