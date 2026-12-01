import { BLOG_CONFIG, MDX_CONTENT_PATHS } from "@/lib/constants";
import type { BlogPost, BlogPostSummary, SyncAppListResponse, SyncAppPost } from "@/lib/interfaces";
import { getPosts } from "@/lib/mdx";
import { isPublishedPost, mergePosts, syncAppFailed, toSummary } from "@/utils/utils";
import { cache } from "react";

import { syncAppFetch } from "./syncapp-client";

const { PUBLISHED_STATUS, SYNCAPP_PAGE_LIMIT, SYNCAPP_MAX_PAGES } = BLOG_CONFIG;

async function fetchSyncAppPostBySlug(slug: string): Promise<BlogPost | null> {
  const res = await syncAppFetch(`/posts/slug/${encodeURIComponent(slug)}`);

  if (res.status === 404) return null;
  if (!res.ok) throw syncAppFailed(`post "${slug}"`, res.status);

  const json = (await res.json()) as { success?: boolean; data?: SyncAppPost };
  if (!json.success || !json.data || !isPublishedPost(json.data)) return null;

  return { ...toSummary(json.data), content: json.data.content_markdown || "" };
}

async function fetchSyncAppPage(page: number): Promise<{ posts: SyncAppPost[]; totalPages: number }> {
  const res = await syncAppFetch(`/posts?page=${page}&limit=${SYNCAPP_PAGE_LIMIT}&status=${PUBLISHED_STATUS}`);
  if (!res.ok) throw syncAppFailed(`posts list (page ${page})`, res.status);

  const json = (await res.json()) as SyncAppListResponse;
  const reportedTotalPages = json.pagination?.totalPages;
  const totalPages =
    reportedTotalPages && reportedTotalPages > 0 ? Math.min(reportedTotalPages, SYNCAPP_MAX_PAGES) : 1;

  return {
    posts: (json.data || []).filter(isPublishedPost),
    totalPages,
  };
}

/** Published SyncApp posts, summaries only. A failed request throws so ISR keeps the last good page. */
async function fetchAllSyncAppPosts(): Promise<BlogPostSummary[]> {
  const first = await fetchSyncAppPage(1);
  const rest =
    first.totalPages > 1
      ? await Promise.all(Array.from({ length: first.totalPages - 1 }, (_, index) => fetchSyncAppPage(index + 2)))
      : [];

  return [first, ...rest].flatMap((page) => page.posts).map(toSummary);
}

function localSummaries(): BlogPostSummary[] {
  return getPosts(MDX_CONTENT_PATHS.BLOG).map(({ metadata, slug }) => ({
    metadata,
    slug,
    source: "local",
  }));
}

export const getBlogPosts = cache(async (): Promise<BlogPostSummary[]> => {
  const [syncAppPosts, localPosts] = await Promise.all([fetchAllSyncAppPosts(), Promise.resolve(localSummaries())]);
  return mergePosts(syncAppPosts, localPosts);
});

export const getBlogPostBySlug = cache(async (slug: string): Promise<BlogPost | null> => {
  const syncAppPost = await fetchSyncAppPostBySlug(slug);
  if (syncAppPost) return syncAppPost;

  const localPost = getPosts(MDX_CONTENT_PATHS.BLOG).find((post) => post.slug === slug);
  if (!localPost) return null;

  return { ...localPost, source: "local" };
});
