import fs from "fs";
import path from "path";
import matter from "gray-matter";

import { MDX_CONTENT_PATHS } from "@/lib/constants";
import type { MdxContentPath, PostMetadata } from "@/lib/interfaces";
import { normalizePublishedAt, normalizeTag } from "@/utils/utils";

function getMDXFiles(dir: string) {
  if (!fs.existsSync(dir)) {
    return [];
  }

  return fs.readdirSync(dir).filter((file) => path.extname(file) === ".mdx");
}

function readMDXFile(filePath: string) {
  const rawContent = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(rawContent);

  const metadata: PostMetadata = {
    title: typeof data.title === "string" ? data.title : "",
    subtitle: typeof data.subtitle === "string" ? data.subtitle : "",
    publishedAt: normalizePublishedAt(data.publishedAt),
    summary: typeof data.summary === "string" ? data.summary : "",
    image: typeof data.image === "string" ? data.image : "",
    images: Array.isArray(data.images)
      ? data.images.filter((img): img is string => typeof img === "string" && img.trim().length > 0)
      : [],
    tag: normalizeTag(data.tag),
    team: Array.isArray(data.team) ? data.team : [],
    link: typeof data.link === "string" ? data.link : "",
  };

  return { metadata, content };
}

function getMDXData(dir: string) {
  const mdxFiles = getMDXFiles(dir);
  return mdxFiles.map((file) => {
    const { metadata, content } = readMDXFile(path.join(dir, file));
    const slug = path.basename(file, path.extname(file));

    return {
      metadata,
      slug,
      content,
    };
  });
}

// Literal path segments (not spread from MDX_CONTENT_PATHS) so Turbopack does not trace the whole project.
const BLOG_POSTS_DIR = path.join(process.cwd(), "src", "app", "blog", "posts");
const WORK_PROJECTS_DIR = path.join(process.cwd(), "src", "app", "work", "projects");

const CONTENT_DIRS: Record<keyof typeof MDX_CONTENT_PATHS, string> = {
  BLOG: BLOG_POSTS_DIR,
  WORK: WORK_PROJECTS_DIR,
};

function contentPathKey(contentPath: MdxContentPath): keyof typeof MDX_CONTENT_PATHS {
  if (contentPath === MDX_CONTENT_PATHS.BLOG) return "BLOG";
  return "WORK";
}

export function getPosts(contentPath: MdxContentPath) {
  return getMDXData(CONTENT_DIRS[contentPathKey(contentPath)]);
}
