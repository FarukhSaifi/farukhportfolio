import { getBlogPosts } from "@/lib/blog-posts";
import { MDX_CONTENT_PATHS, ROUTES } from "@/lib/constants";
import { getPosts } from "@/lib/mdx";
import { baseURL, routes as routesConfig } from "@/resources";
import type { MetadataRoute } from "next";

/** Private / OAuth callback routes — never list in sitemap. */
const SITEMAP_EXCLUDED_ROUTES = new Set<string>([
  ROUTES.ADMIN,
  ROUTES.SPOTIFY_AUTH,
  ROUTES.SPOTIFY_SUCCESS,
  ROUTES.YOUTUBE_MUSIC_SUCCESS,
]);

/** Regenerate sitemap on the same schedule as SyncApp blog fetches (5 min). */
export const revalidate = 300;

function toValidDateString(date?: string): string | undefined {
  if (!date) return undefined;
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString().split("T")[0];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const blogs = routesConfig[ROUTES.BLOG]
    ? (await getBlogPosts()).map((post) => ({
        url: `${baseURL}/blog/${post.slug}`,
        lastModified: toValidDateString(post.metadata.publishedAt),
      }))
    : [];

  const works = routesConfig[ROUTES.WORK]
    ? getPosts(MDX_CONTENT_PATHS.WORK).map((post) => ({
        url: `${baseURL}/work/${post.slug}`,
        lastModified: toValidDateString(post.metadata.publishedAt),
      }))
    : [];

  const latestBlogDate = blogs[0]?.lastModified;
  const latestWorkDate = works.reduce<string | undefined>((latest, item) => {
    if (!item.lastModified) return latest;
    return !latest || item.lastModified > latest ? item.lastModified : latest;
  }, undefined);

  const activeRoutes = Object.keys(routesConfig).filter(
    (route) => routesConfig[route as keyof typeof routesConfig] && !SITEMAP_EXCLUDED_ROUTES.has(route),
  );

  const routes = activeRoutes.map((route) => ({
    url: `${baseURL}${route !== "/" ? route : ""}`,
    lastModified: route === ROUTES.WORK ? latestWorkDate : latestBlogDate,
  }));

  return [...routes, ...blogs, ...works];
}
