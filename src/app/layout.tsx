import type { Metadata, Viewport } from "next";

import "@/resources/custom.css";
import "@once-ui-system/core/css/styles.css";
import "@once-ui-system/core/css/tokens.css";

import classNames from "classnames";

import { Footer, Header, Providers, RouteGuard } from "@/components";
import { ANALYTICS, APP_CONFIG } from "@/lib/constants";
import { about, baseURL, dataStyle, effects, fonts, home, person, sameAs, style } from "@/resources";
import type { OnceUiOpacity } from "@/types";
import { Background, Column, RevealFx, Row, type SpacingToken, VisuallyHidden } from "@once-ui-system/core";
import { SpeedInsights } from "@vercel/speed-insights/next";

const VALID_GTM_ID_RE = /^GTM-[A-Z0-9]+$/;
const VALID_GA4_ID_RE = /^G-[A-Z0-9]+$/;

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(baseURL),
    title: {
      default: home.title,
      template: `%s | ${person.name}`,
    },
    description: home.description,
    alternates: {
      types: {
        "application/rss+xml": `${baseURL}/api/rss`,
      },
    },
    ...(ANALYTICS.GOOGLE_SITE_VERIFICATION
      ? {
          verification: {
            google: ANALYTICS.GOOGLE_SITE_VERIFICATION,
          },
        }
      : {}),
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gtmId = VALID_GTM_ID_RE.test(ANALYTICS.GTM_ID) ? ANALYTICS.GTM_ID : "";
  const gaMeasurementId = VALID_GA4_ID_RE.test(ANALYTICS.GA_MEASUREMENT_ID) ? ANALYTICS.GA_MEASUREMENT_ID : "";
  const currentEmployer = about.work.experiences[0]?.company;
  const personWebsiteSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${baseURL}/#person`,
        name: person.name,
        url: baseURL,
        image: `${baseURL}${person.avatar}`,
        jobTitle: person.role,
        ...(currentEmployer
          ? {
              worksFor: {
                "@type": "Organization",
                name: currentEmployer,
              },
            }
          : {}),
        address: {
          "@type": "PostalAddress",
          addressLocality: "New Delhi",
          addressCountry: "IN",
        },
        sameAs: Object.values(sameAs).filter(Boolean),
      },
      {
        "@type": "WebSite",
        "@id": `${baseURL}/#website`,
        url: baseURL,
        name: `${person.name} — Portfolio & Engineering Blog`,
        description: home.description,
        publisher: { "@id": `${baseURL}/#person` },
      },
    ],
  }).replace(/</g, "\\u003c");

  return (
    <html
      lang={person.locale ?? "en"}
      data-theme={style.theme}
      data-neutral={style.neutral}
      data-brand={style.brand}
      data-accent={style.accent}
      data-border={style.border}
      data-solid={style.solid}
      data-solid-style={style.solidStyle}
      data-surface={style.surface}
      data-transition={style.transition}
      data-scaling={style.scaling}
      data-viz-style={dataStyle.mode}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={classNames(fonts.heading.variable, fonts.body.variable, fonts.label.variable, fonts.code.variable)}
    >
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <link rel="preconnect" href="https://i.scdn.co" />
        <link rel="dns-prefetch" href="https://i.scdn.co" />
        {/* Google Tag Manager — must be in SSR HTML <head> for GTM install detection */}
        {APP_CONFIG.IS_PRODUCTION && gtmId ? (
          <script
            id="gtm-base"
            /* biome-ignore lint/security/noDangerouslySetInnerHtml: Static GTM bootstrap using regex-validated GTM ID */
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${gtmId}');`,
            }}
          />
        ) : null}
        {/* GA4 Google tag (gtag.js) — SSR so Tag Assistant detects a Google tag; enables window.gtag */}
        {APP_CONFIG.IS_PRODUCTION && gaMeasurementId ? (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`} />
            <script
              id="ga4-gtag"
              /* biome-ignore lint/security/noDangerouslySetInnerHtml: Static GA4 init using regex-validated measurement ID */
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('js',new Date());gtag('config','${gaMeasurementId}',{send_page_view:false});`,
              }}
            />
          </>
        ) : null}
        <script
          id="theme-init"
          /* biome-ignore lint/security/noDangerouslySetInnerHtml: Synchronous theme init before paint using static JSON-encoded config */
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const root = document.documentElement;
                  const config = ${JSON.stringify({
                    brand: style.brand,
                    accent: style.accent,
                    neutral: style.neutral,
                    solid: style.solid,
                    "solid-style": style.solidStyle,
                    border: style.border,
                    surface: style.surface,
                    transition: style.transition,
                    scaling: style.scaling,
                    "viz-style": dataStyle.mode,
                  })};
                  
                  for (const [key, value] of Object.entries(config)) {
                    root.setAttribute('data-' + key, localStorage.getItem('data-' + key) || value);
                  }
                  
                  const savedTheme = localStorage.getItem('data-theme');
                  const resolvedTheme = (!savedTheme || savedTheme === 'system') 
                    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
                    : savedTheme;
                  root.setAttribute('data-theme', resolvedTheme);
                } catch (e) {
                  document.documentElement.setAttribute('data-theme', 'dark');
                }
              })();
            `,
          }}
        />
        <script
          id="person-website-schema"
          type="application/ld+json"
          /* biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD structured data serialized and escaped via stringifySafeJsonLd */
          dangerouslySetInnerHTML={{ __html: personWebsiteSchema }}
        />
      </head>
      <body suppressHydrationWarning>
        {/* Google Tag Manager (noscript) — immediately after <body> */}
        {APP_CONFIG.IS_PRODUCTION && gtmId ? (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
              title="Google Tag Manager"
            />
          </noscript>
        ) : null}
        <Providers>
          <Column
            background="page"
            fillWidth
            className="page-shell"
            style={{ minHeight: "100dvh" }}
            margin="0"
            padding="0"
            horizontal="center"
          >
            <RevealFx fill position="absolute" revealedByDefault={true}>
              <Background
                mask={{
                  x: effects.mask.x,
                  y: effects.mask.y,
                  radius: effects.mask.radius,
                  cursor: effects.mask.cursor,
                }}
                gradient={{
                  display: effects.gradient.display,
                  opacity: effects.gradient.opacity as OnceUiOpacity,
                  x: effects.gradient.x,
                  y: effects.gradient.y,
                  width: effects.gradient.width,
                  height: effects.gradient.height,
                  tilt: effects.gradient.tilt,
                  colorStart: effects.gradient.colorStart,
                  colorEnd: effects.gradient.colorEnd,
                }}
                dots={{
                  display: effects.dots.display,
                  opacity: effects.dots.opacity as OnceUiOpacity,
                  size: effects.dots.size as SpacingToken,
                  color: effects.dots.color,
                }}
                grid={{
                  display: effects.grid.display,
                  opacity: effects.grid.opacity as OnceUiOpacity,
                  color: effects.grid.color,
                  width: effects.grid.width,
                  height: effects.grid.height,
                }}
                lines={{
                  display: effects.lines.display,
                  opacity: effects.lines.opacity as OnceUiOpacity,
                  size: effects.lines.size as SpacingToken,
                  thickness: effects.lines.thickness,
                  angle: effects.lines.angle,
                  color: effects.lines.color,
                }}
              />
            </RevealFx>
            <VisuallyHidden as="a" href="#main" focusable>
              Skip to main content
            </VisuallyHidden>
            <Row fillWidth minHeight="16" s={{ hide: true }} />
            <Header />
            <Row as="main" id="main" zIndex={0} fillWidth padding="l" className="app-main" horizontal="center" flex={1}>
              <Row horizontal="center" fillWidth minHeight="0">
                <RouteGuard>{children}</RouteGuard>
              </Row>
            </Row>
            <Footer />
            <SpeedInsights />
          </Column>
        </Providers>
      </body>
    </html>
  );
}
