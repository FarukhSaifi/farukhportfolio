import type { Metadata } from "next";
import { Meta } from "@once-ui-system/core";
import { baseURL } from "@/resources";

interface PageMetadataOptions {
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

/**
 * Generates Next.js Metadata via Once UI `Meta.generate` with an explicit
 * canonical URL and consistent `openGraph.url` across all routes.
 *
 * Titles are always `absolute` so the root layout template (`%s | Name`)
 * does not stack when the page title already includes the person name.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  image,
  type,
  publishedTime,
  author,
  keywords,
}: PageMetadataOptions): Metadata {
  const normalizedPath = path === "/" ? "" : path;
  const canonicalUrl = `${baseURL}${normalizedPath}`;

  const generated = Meta.generate({
    title,
    description,
    baseURL,
    path,
    image,
    type,
    publishedTime,
    author,
    canonical: canonicalUrl,
  });

  return {
    ...generated,
    title: {
      absolute: title,
    },
    openGraph: {
      ...generated.openGraph,
      url: canonicalUrl,
    },
    alternates: {
      ...generated.alternates,
      canonical: canonicalUrl,
    },
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
  };
}

/** Shared metadata for private OAuth / admin surfaces — noindex, absolute title, no canonical. */
export function buildPrivateRouteMetadata(title: string): Metadata {
  return {
    title: {
      absolute: title,
    },
    description: "",
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: {
        index: false,
        follow: false,
        noimageindex: true,
      },
    },
    alternates: {
      canonical: null,
    },
  };
}
