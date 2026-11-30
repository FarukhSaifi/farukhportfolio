import mdx from "@next/mdx";
import { NEXT_IMAGE_REMOTE_PATTERNS } from "./src/lib/constants/remote-image-hosts.mjs";

const withMDX = mdx({
  extension: /\.mdx?$/,
  options: {},
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,

  pageExtensions: ["ts", "tsx", "md", "mdx"],
  transpilePackages: ["next-mdx-remote"],

  /** Keep native driver out of the server bundle (faster builds, smaller output). */
  serverExternalPackages: ["mongodb"],

  experimental: {
    /** Tree-shake heavy barrel exports at build time. */
    // Do not add @once-ui-system/core here — it breaks prerender (undefined components).
    optimizePackageImports: ["react-icons"],
  },

  turbopack: {
    resolveExtensions: [".tsx", ".ts", ".jsx", ".js", ".mdx", ".md", ".json"],
  },

  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: NEXT_IMAGE_REMOTE_PATTERNS,
  },

  sassOptions: {
    compiler: "modern",
    silenceDeprecations: ["legacy-js-api"],
  },
  /**
   * Compatibility redirects for removed per-service music routes.
   * Stale clients / tabs still hit these after the unified `/api/music/*` migrate.
   */
  async rewrites() {
    return [
      {
        source: "/api/spotify/public-now-playing",
        destination: "/api/music/public-now-playing?service=spotify",
      },
      {
        source: "/api/youtube-music/public-now-playing",
        destination: "/api/music/public-now-playing?service=youtube_music",
      },
      {
        source: "/api/apple-music/public-now-playing",
        destination: "/api/music/public-now-playing?service=apple_music",
      },
    ];
  },

  async headers() {
    /**
     * Report-Only CSP: observe violations without blocking GTM/GA/Spotify images.
     * Promote to enforcing CSP after verifying no false positives in production.
     */
    const cspReportOnly = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://*.vercel-scripts.com https://va.vercel-scripts.com https://vercel.live",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https: http:",
      "font-src 'self' data:",
      "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://vitals.vercel-insights.com https://*.spotify.com https://api.spotify.com https://i.scdn.co https://*.googleapis.com https://*.gstatic.com https://vercel.live",
      "frame-src https://www.googletagmanager.com https://cal.com https://*.cal.com https://vercel.live",
      "media-src 'self' https://*.scdn.co https://i.scdn.co",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join("; ");

    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Content-Security-Policy-Report-Only", value: cspReportOnly },
        ],
      },
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/admin",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/spotify-auth",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/spotify-success",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/youtube-music-success",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "(?<host>.*\\.vercel\\.app)" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  // Dev browser may hit localhost or 127.0.0.1; without these, /_next chunks (e.g. mermaid) are blocked.
  allowedDevOrigins: ["127.0.0.1", "localhost", "192.168.1.79"],
};

export default withMDX(nextConfig);
