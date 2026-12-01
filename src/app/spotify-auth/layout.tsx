import type { Metadata } from "next";

import { PRIVATE_ROUTE_TITLES } from "@/lib/constants";
import { buildPrivateRouteMetadata } from "@/lib/seo";

/** Private OAuth start — no SEO/social metadata; block indexing. */
export const metadata: Metadata = buildPrivateRouteMetadata(PRIVATE_ROUTE_TITLES.SPOTIFY_AUTH);

export default function SpotifyAuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
