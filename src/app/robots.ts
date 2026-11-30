import { baseURL } from "@/resources";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/og/generate", "/api/rss"],
        disallow: ["/api/", "/admin", "/spotify-auth", "/spotify-success", "/youtube-music-success"],
      },
    ],
    sitemap: `${baseURL}/sitemap.xml`,
  };
}
