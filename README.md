# Farukh Saifi's Portfolio

A modern, clean, and professional portfolio website built with Next.js 16 and Once UI. This portfolio showcases my work as a Software Engineer specializing in MERN Stack development, featuring an MDX-based content system for projects and blog posts (with optional SyncApp-sourced posts and Mermaid diagrams), an about/CV page, a "Now Playing" music widget, a newsletter, and a password-protected admin area.

View the [demo here](https://farukh.me)

![Farukh Saifi Portfolio](public/images/cover.png)

## 🚀 Getting Started

### Prerequisites

- Node.js (current LTS, 20 or higher recommended)
- npm (CI and the lockfile use npm)

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/FarukhSaifi/farukhportfolio.git
cd farukhportfolio
```

**2. Install dependencies**

```bash
npm install
```

**3. Configure environment variables**

Copy `.env.example` to `.env.local` and fill in the values you need (see [Environment Variables](#environment-variables)). At a minimum, set `NEXT_PUBLIC_BASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `AUTH_SECRET`.

**4. Run development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the result.

**5. Configure your portfolio**

Edit the configuration file:

```
src/resources/once-ui.config.ts
```

**6. Update your content**

Edit your personal information, work experience, and projects:

```
src/resources/content.tsx
```

**7. Add blog posts and projects**

Create new `.mdx` files in:

- Blog posts: `src/app/blog/posts/`
- Projects: `src/app/work/projects/`

### Scripts

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Type-check the project (`tsc --noEmit`) |
| `npm run biome-lint` | Lint `src/`, `next.config.mjs`, and `eslint.config.mjs` with Biome |
| `npm run biome-write` | Format the project with Biome |
| `npx eslint .` | Run ESLint (also run in CI) |

## ✨ Features

### 🔍 SEO Optimized

- Absolute titles, canonical URLs, and Open Graph metadata on every public page via `src/lib/seo.ts`
- Dynamic Open Graph and X (Twitter) image generation at `/api/og/generate` with `next/og`
- Automatic schema.org structured data (JSON-LD) via the Once UI `Schema` component
- Generated `sitemap.xml` (blog and project slugs included) and `robots.txt`
- RSS 2.0 feed at `/api/rss`
- Private pages (admin, music OAuth callbacks) and `*.vercel.app` preview hosts are marked `noindex`

### 🎯 Design

- **Responsive Layout**: Optimized for all screen sizes (mobile, tablet, desktop)
- **Timeless Design**: Clean, professional aesthetic without heavy animations
- **Customizable**: Endless customization options through [data attributes](https://once-ui.com/docs/theming)
- **Dark Mode**: Theme support through Once UI; the header theme toggle is controlled by `display.themeSwitcher` in `once-ui.config.ts`

### 📝 Content Management

- **MDX Support**: Write blog posts and project descriptions in MDX format
- **Mermaid Diagrams**: Fenced ` ```mermaid ` blocks render as diagrams in blog posts
- **SyncApp Posts**: Published posts are pulled from the SyncApp API and merged with local MDX posts
- **Conditional Rendering**: Show/hide sections based on content configuration
- **Flexible Pages**: Enable or disable pages for blog, work, gallery, and about/CV in `once-ui.config.ts` (the gallery is currently disabled)
- **Social Links**: Automatically generate and display social media links
- **Hire / Consult CTA**: A call-to-action (`HireConsultCta`) on blog and project pages

### 🎵 Now Playing

- Multi-service "Now Playing" widget supporting Spotify, YouTube Music, and Apple Music
- OAuth connect/disconnect controls in the admin area
- Setup guide for YouTube Music: [YOUTUBE_MUSIC_SETUP.md](YOUTUBE_MUSIC_SETUP.md)

### 📬 Newsletter & Analytics

- Newsletter signup form that posts to `/api/newsletter/subscribe` and sends email through Resend
- Google Tag Manager, GA4, Vercel Analytics, and Speed Insights

### 🔐 Security

- Admin login backed by a signed JWT session cookie (`AUTH_SECRET`), see `src/lib/admin-session.ts`
- `src/proxy.ts` (the Next.js 16 replacement for middleware) checks the session on `/admin` routes and sets `noindex` and `no-store`
- `/api/authenticate` fails closed with a `503` if admin credentials are not configured
- Security headers on every route: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS, and COOP
- A `Content-Security-Policy-Report-Only` header is set while the policy is validated in production; it is not enforcing yet

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org) with App Router (plus Pages Router API routes for music OAuth)
- **UI Library**: [Once UI System](https://once-ui.com) - Core components
- **Language**: TypeScript with React 19
- **Styling**: SCSS with CSS Modules
- **Content**: MDX (`next-mdx-remote`, `gray-matter`), Prism syntax highlighting, Mermaid
- **Data & Auth**: MongoDB, `jose` (JWT sessions)
- **Email**: Resend
- **Analytics**: Google Tag Manager, GA4, Vercel Analytics and Speed Insights
- **Tooling**: Biome, ESLint, `tsc --noEmit`
- **Deployment**: Optimized for Vercel

## 📦 Project Structure

```
src/
├── app/                        # Next.js App Router
│   ├── about/                  # About page
│   ├── admin/                  # Password-protected admin (music services)
│   ├── blog/                   # Blog pages and posts (blog/posts/*.mdx)
│   ├── work/                   # Work/projects pages (work/projects/*.mdx)
│   ├── gallery/                # Gallery page (disabled by default)
│   ├── spotify-auth/           # Music OAuth pages
│   ├── spotify-success/
│   ├── youtube-music-success/
│   ├── api/                    # App Router API routes
│   │   ├── authenticate/       # Admin login
│   │   ├── check-auth/         # Session check
│   │   ├── logout/             # Admin logout
│   │   ├── newsletter/subscribe/
│   │   ├── og/generate/        # Open Graph image generation
│   │   └── rss/                # RSS feed
│   ├── robots.ts               # robots.txt
│   ├── sitemap.ts              # sitemap.xml
│   └── layout.tsx              # Root layout
├── pages/api/music/            # Music OAuth + public now-playing (Pages Router)
├── components/                 # React components
│   ├── about/                  # About page components
│   ├── admin/                  # Admin shell and music service panels
│   ├── blog/                   # Blog components (posts, Mermaid, share, ...)
│   ├── gallery/                # Gallery components
│   ├── work/                   # Work/projects components
│   └── ...                     # Header, Footer, NowPlaying, HireConsultCta, Mailchimp, ...
├── hooks/                      # useSpotify, useYoutubeMusic, useAppleMusic, useToast, ...
├── lib/                        # SEO, auth/session, MDX, blog sources, music, newsletter, constants
├── resources/                  # Configuration and content
│   ├── content.tsx             # Personal info, work experience, etc.
│   ├── once-ui.config.ts       # UI and page configuration
│   └── icons.ts                # Custom icons
├── proxy.ts                    # Next.js 16 proxy for /admin
├── types/                      # TypeScript type definitions
└── utils/                      # Small helpers (e.g. formatDate)
```

## 🎯 Key Sections

### Home Page

- Hero section with introduction
- Featured projects
- Latest blog posts
- Newsletter subscription

### About Page

- Personal introduction
- Work experience timeline
- Education background
- Technical skills showcase
- Social media links

### Work/Projects Page

- Grid layout showcasing projects (2x2 on desktop)
- Project case studies with MDX content
- Links to GitHub repositories
- Project images and descriptions

### Blog Page

- Posts from local MDX files and the SyncApp API (SyncApp wins on a slug clash)
- Mermaid diagrams and syntax-highlighted code
- Share section, newsletter signup, and a hire/consult CTA on each post
- SEO optimized, with per-post Open Graph images and an RSS feed

### Gallery Page

- Photo gallery with masonry layout
- Horizontal and vertical image support
- Disabled by default; enable it by setting `[ROUTES.GALLERY]: true` in `src/resources/once-ui.config.ts`

### Admin Page

- Sign in at `/admin` with `ADMIN_EMAIL` and `ADMIN_PASSWORD`
- Connect or disconnect Spotify, YouTube Music, and Apple Music for the Now Playing widget

## 🔧 Configuration

### Environment Variables

Copy `.env.example` to `.env.local`. The most important variables are:

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_BASE_URL` | Yes | Canonical URLs, Open Graph, RSS, sitemap, and OAuth redirects |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Yes | Admin login (`/admin`) |
| `AUTH_SECRET` | Yes in production | Signs the admin JWT session cookie (required in production; dev-only fallback to `ADMIN_PASSWORD`) |
| `MONGODB_URI` | For music | Stores music tokens and last-played data |
| `NEXT_PUBLIC_GTM_ID` | Production | Google Tag Manager container |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Production | GA4 `gtag` |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Optional | Search Console verification token |
| `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` | Spotify | Spotify OAuth |
| `YOUTUBE_MUSIC_CLIENT_ID`, `YOUTUBE_MUSIC_CLIENT_SECRET` | YouTube Music | Google OAuth |
| `MUSIC_KIT_TEAM_ID`, `MUSIC_KIT_KEY_ID`, `MUSIC_KIT_PRIVATE_KEY`, `MUSIC_KIT_ID` | Apple Music | MusicKit |
| `RESEND_API_KEY`, `RESEND_FROM` | Newsletter | Sending email through Resend |
| `RESEND_SEGMENT_ID`, `NEWSLETTER_NOTIFY_EMAIL` | Optional | Newsletter contact segment and notification address |
| `SYNCAPP_API_URL`, `SYNCAPP_API_TOKEN` (or `SYNCAPP_EMAIL` + `SYNCAPP_PASSWORD`) | Optional | Pull blog posts from SyncApp |

See `.env.example` for the full list, including optional redirect URI overrides.

### Customization

1. **Personal Information**: Edit `src/resources/content.tsx`
2. **UI Theme and Pages**: Edit `src/resources/once-ui.config.ts`
3. **Styling**: Modify SCSS files in `src/components/`
4. **Icons**: Add custom icons in `src/resources/icons.ts`

## 📝 Adding Content

### Create a Blog Post

Create a new `.mdx` file in `src/app/blog/posts/`. The file name becomes the slug.

```mdx
---
title: "My Blog Post Title"
subtitle: "Optional subheading"
publishedAt: "2025-01-20"
summary: "A brief summary used for SEO and RSS"
image: "/images/blog/cover.jpg"
tag: "React"
---

## Introduction

Your blog post content here...
```

Notes:

- `subtitle` and `image` are optional. If `image` is missing, an Open Graph image is generated from the title.
- `tag` can be a string or an array; only the first value is used.
- To add a diagram, use a fenced `mermaid` code block.

### Create a Project

Create a new `.mdx` file in `src/app/work/projects/`:

```mdx
---
title: "Project Name"
publishedAt: "2025-01-20"
summary: "Project description"
images:
  - "/images/projects/project-01/cover-01.jpg"
team:
  - name: "Your Name"
    role: "Role"
    avatar: "/images/avatar.jpg"
    linkedIn: "https://www.linkedin.com/in/your-profile"
link: "https://github.com/yourusername/project"
---

## Overview

Your project description...
```

## 🚀 Deployment

### Deploy to Vercel

The easiest way to deploy is using [Vercel](https://vercel.com):

1. Push your code to GitHub
2. Import your repository in Vercel
3. Add the environment variables from `.env.example` in **Settings → Environment Variables**
4. Vercel will automatically detect Next.js and deploy

### Google Tag Manager, GA4 & Search Console

Production loads **GTM** (`GTM-TZ7SLTFP`) and, when configured, the **GA4 Google tag** (`gtag.js`) in SSR `<head>` so Tag Assistant detects a Google tag and `window.gtag` works for in-app events. Vercel Analytics remains separate.

1. Create a [GA4](https://analytics.google.com) Web stream for `https://farukh.me`; copy Measurement ID (`G-XXXXXXXX`).
2. In Vercel → **Settings → Environment Variables** (Production), set:
   - `NEXT_PUBLIC_GTM_ID=GTM-TZ7SLTFP`
   - `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXX` (**required** for Tag Assistant / `gtag`)
   - `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=…` (optional)
3. Redeploy. Verify: Tag Assistant on `https://farukh.me`, console `typeof gtag === "function"`, GA4 **Realtime**.
4. Do **not** also publish a GA4 Configuration tag in GTM that sends page views (would double-count). Keep GTM for optional extra tags / Preview.
5. Search Console: verify the property, submit `https://farukh.me/sitemap.xml`. See `.env.example`.

### Build for Production

```bash
npm run build
npm start
```

### Continuous Integration

The `ci.yml` workflow runs on pull requests and pushes to `master`:

1. `npm run lint` (type-check)
2. `npm run biome-lint`
3. `npx eslint .`
4. `npm audit --audit-level=high`
5. `npm run build`

Run the same checks locally before pushing. Other workflows handle CodeQL scanning and Dependabot auto-fix/preview PRs.

## 🤖 Agent Team

The `.github/agents/` directory defines specialized agents for frontend, backend, DevOps/QA, SEO, content, and business work on this repo. See [.github/agents/README.md](.github/agents/README.md) for the org chart and routing guide.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 About Me

**Farukh Saifi** - Software Engineer | MERN Stack

- 📍 Location: New Delhi, India
- 💼 Currently: Senior Software Engineer
- 🌐 Website: [www.farukh.me](https://www.farukh.me)
- 📧 Email: <farukh.saifi@icloud.com>
- 💻 GitHub: [@FarukhSaifi](https://github.com/FarukhSaifi)
- 💼 LinkedIn: [farukh-saifi](https://www.linkedin.com/in/farukh-saifi)

## 🙏 Acknowledgments

- Built with [Once UI System](https://once-ui.com)
- Portfolio template by [Once UI System](https://github.com/once-ui-system/magic-portfolio)
- Powered by [Next.js](https://nextjs.org)

---

**Built with ❤️ by Farukh Saifi**
