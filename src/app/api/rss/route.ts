import { getBlogPosts } from "@/lib/blog-posts";
import { baseURL, blog, person } from "@/resources";
import { NextResponse } from "next/server";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeCdata(value: string): string {
  return value.replace(/]]>/g, "]]]]><![CDATA[>");
}

function resolveImageUrl(image?: string): string {
  if (!image) {
    return "";
  }
  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }
  const normalized = image.startsWith("/") ? image : `/${image}`;
  return `${baseURL}${normalized}`;
}

function inferImageMimeType(url: string): string {
  const cleanPath = url.split("?")[0]?.toLowerCase() ?? "";
  if (cleanPath.endsWith(".png")) {
    return "image/png";
  }
  if (cleanPath.endsWith(".webp")) {
    return "image/webp";
  }
  if (cleanPath.endsWith(".gif")) {
    return "image/gif";
  }
  return "image/jpeg";
}

function formatRfc822Date(value?: string): string | null {
  if (!value) {
    return null;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toUTCString();
}

export async function GET() {
  try {
    const sortedPosts = await getBlogPosts();
    const authorEmail = person.email || "noreply@farukh.me";
    const authorLabel = escapeXml(`${authorEmail} (${person.name})`);
    const avatarUrl = escapeXml(resolveImageUrl(person.avatar || "/images/avatar.jpg"));

    const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(blog.title)}</title>
    <link>${escapeXml(`${baseURL}/blog`)}</link>
    <description>${escapeXml(blog.description)}</description>
    <language>${escapeXml(person.locale ?? "en")}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(`${baseURL}/api/rss`)}" rel="self" type="application/rss+xml" />
    <managingEditor>${authorLabel}</managingEditor>
    <webMaster>${authorLabel}</webMaster>
    <image>
      <url>${avatarUrl}</url>
      <title>${escapeXml(blog.title)}</title>
      <link>${escapeXml(`${baseURL}/blog`)}</link>
    </image>
    ${sortedPosts
      .map((post) => {
        const postUrl = escapeXml(`${baseURL}/blog/${post.slug}`);
        const pubDate = formatRfc822Date(post.metadata.publishedAt);
        const imageUrl = resolveImageUrl(post.metadata.image);
        const enclosureTag = imageUrl
          ? `<enclosure url="${escapeXml(imageUrl)}" length="0" type="${inferImageMimeType(imageUrl)}" />`
          : "";
        const categoryTag = post.metadata.tag ? `<category>${escapeXml(post.metadata.tag)}</category>` : "";

        return `
    <item>
      <title>${escapeXml(post.metadata.title)}</title>
      <link>${postUrl}</link>
      <guid>${postUrl}</guid>
      ${pubDate ? `<pubDate>${pubDate}</pubDate>` : ""}
      <description><![CDATA[${escapeCdata(post.metadata.summary || "")}]]></description>
      ${enclosureTag}
      ${categoryTag}
      <author>${authorLabel}</author>
    </item>`;
      })
      .join("")}
  </channel>
</rss>`;

    return new NextResponse(rssXml, {
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    console.error("Failed to generate RSS feed:", error);
    // Feed readers expect XML, not JSON; never let a CDN cache the failure.
    const errorXml = `<?xml version="1.0" encoding="UTF-8"?>
<error>
  <message>Failed to generate RSS feed</message>
</error>`;
    return new NextResponse(errorXml, {
      status: 500,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }
}
