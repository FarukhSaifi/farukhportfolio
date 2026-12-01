import { CustomMDX } from "@/components/mdx";
import { isHtmlBlogContent } from "@/utils/utils";
import type { BlogPostContentProps } from "@/lib/interfaces";

import { SyncAppHtmlContent } from "./SyncAppHtmlContent";

export function BlogPostContent({ post }: { post: BlogPostContentProps }) {
  const isHtml = isHtmlBlogContent(post.content ?? "");

  if (post.source === "syncapp" && isHtml) {
    return <SyncAppHtmlContent html={post.content} />;
  }

  return <CustomMDX source={post.content} />;
}
