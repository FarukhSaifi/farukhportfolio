# Security Policy

This document describes how [farukhportfolio](https://github.com/FarukhSaifi/farukhportfolio) (current package version **2.3.0**) handles security, and how to report a vulnerability. The live site is [farukh.me](https://farukh.me).

Security fixes are applied on the current `master` line. Older published versions are not maintained separately.

## Reporting a vulnerability

Email [farukh.saifi@icloud.com](mailto:farukh.saifi@icloud.com) with:

- A description of the issue and the affected route or component
- Steps to reproduce, or a proof of concept that does not include live secrets
- The impact you expect (data exposure, auth bypass, injection, and so on)

Please do not open a public GitHub issue for an unfixed vulnerability.

You can expect an acknowledgement within a few days. If the report is accepted, a fix will land on `master` and you will be told when it is deployed. If it is declined, you will get a short explanation.

## Admin authentication

- `/admin` and the music OAuth controls require `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
- `/api/authenticate` returns **503** when those credentials are not configured, so the admin area fails closed.
- A successful login sets a short-lived (8-hour) **HS256 JWT** session cookie (`src/lib/admin-session.ts`) with `httpOnly: true`, `secure: true`, and `sameSite: "lax"`. The token issuer is `farukhportfolio` and the audience is `admin`.
- `AUTH_SECRET` and `TOKEN_ENCRYPTION_KEY` are **required in production**: with either missing, the app refuses to sign sessions or encrypt tokens (no fallback to `ADMIN_PASSWORD`). In development they fall back to `ADMIN_PASSWORD` with a console warning.
- Set `AUTH_SECRET` in production. Signing keys are derived with `scrypt` (`farukhportfolio-admin-jwt-hs256-v1`).
- Set `TOKEN_ENCRYPTION_KEY` in production. OAuth `access_token` and `refresh_token` values are encrypted at rest in MongoDB using **AES-256-GCM** (`v1:<iv>:<authTag>:<ciphertext>`) before writing to `spotify_credentials`, and legacy plaintext rows are scrubbed when migrated.
- Password and token comparisons use SHA-256 digests and `timingSafeEqual`, so string length is not leaked.
- State-changing admin routes (`POST` / `DELETE`) verify the `Origin` header (`verifySameOriginRequest`) alongside `SameSite=Lax` cookies, and OAuth PKCE cookies are scoped to `Path=/api/music`.
- Login attempts are rate-limited in memory. Auth responses send `Cache-Control: no-store`.

## Admin route gate

`src/proxy.ts` (Next.js 16 proxy, matched on `/admin` and `/admin/:path*`) verifies the session cookie and:

- Sets the request header `x-admin-authenticated` to `1` or `0` for the page
- Adds `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store`

The proxy does not redirect. The admin page and `RouteGuard` still decide whether the admin UI is shown.

## Response headers

`next.config.mjs` sets these headers on every route:

| Header | Value |
| :--- | :--- |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `Content-Security-Policy` | Allows the site plus Google Tag Manager, GA4, Vercel, Cal.com, and HTTPS media hosts (`img-src` restricted to `https:`, `data:`, `blob:`, `'self'`) |

`poweredByHeader` is disabled. The `Content-Security-Policy` header is enforced across all routes.

`/images/:path*` is cached as `public, max-age=31536000, immutable`.

## Indexing

`X-Robots-Tag: noindex, nofollow` is set on:

- `/admin` and `/admin/:path*`
- `/spotify-auth`, `/spotify-success`, and `/youtube-music-success`
- Any request whose host matches `*.vercel.app` (preview deployments)

`src/app/robots.ts` disallows `/api/` except the public OG and RSS routes, and excludes the same private pages. `src/app/sitemap.ts` omits them. `buildPrivateRouteMetadata` in `src/lib/seo.ts` marks those routes `noindex`.

## Secrets

Keep credentials in `.env.local` or the host's environment variables. Do not commit `.env.local`, OAuth tokens, `MUSIC_KIT_PRIVATE_KEY`, or `AUTH_SECRET`. Public now-playing responses are sanitized so refresh tokens and API keys are not returned.
