import { getBlogPosts } from "@/lib/blog-posts";
import type { BlogPostsProps, BlogPostSummary } from "@/lib/interfaces";
import { Grid } from "@once-ui-system/core";
import Post from "./Post";

export async function Posts({ range, columns = "1", thumbnail = false, exclude = [], direction }: BlogPostsProps) {
  const allBlogs = await getBlogPosts();
  const filtered: BlogPostSummary[] = exclude.length ? allBlogs.filter((post) => !exclude.includes(post.slug)) : allBlogs;

  const displayedBlogs = range ? filtered.slice(range[0] - 1, range.length === 2 ? range[1] : filtered.length) : filtered;

  return (
    <>
      {displayedBlogs.length > 0 && (
        <Grid columns={columns} s={{ columns: 1 }} fillWidth marginBottom="40" gap="16">
          {displayedBlogs.map((post, index) => (
            <Post key={post.slug} post={post} thumbnail={thumbnail} direction={direction} index={index} priority={index < 2} />
          ))}
        </Grid>
      )}
    </>
  );
}
