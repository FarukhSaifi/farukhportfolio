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
     * Enforcing Content-Security-Policy: allows the site plus GTM/GA4, Vercel,
     * Cal.com, and HTTPS image/media sources while blocking object embeds,
     * clickjacking frames, and plain-HTTP image/resource loads.
     */
    // `'unsafe-eval'` is only needed by Next.js dev tooling (React Refresh / HMR); never ship it to production.
    const scriptEvalSource = process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'";

    const cspPolicy = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${scriptEvalSource} https://www.googletagmanager.com https://www.google-analytics.com https://*.vercel-scripts.com https://va.vercel-scripts.com https://vercel.live https://js-cdn.music.apple.com`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://vitals.vercel-insights.com https://*.spotify.com https://api.spotify.com https://i.scdn.co https://*.googleapis.com https://*.gstatic.com https://*.apple.com https://vercel.live",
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
          { key: "Content-Security-Policy", value: cspPolicy },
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
};

export default withMDX(nextConfig);
