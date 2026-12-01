import type { Metadata } from "next";

import { PRIVATE_ROUTE_TITLES } from "@/lib/constants";
import { buildPrivateRouteMetadata } from "@/lib/seo";

/** Private OAuth callback — no SEO/social metadata; block indexing. */
export const metadata: Metadata = buildPrivateRouteMetadata(PRIVATE_ROUTE_TITLES.YOUTUBE_MUSIC_SUCCESS);

export default function YoutubeMusicSuccessLayout({ children }: { children: React.ReactNode }) {
  return children;
}
