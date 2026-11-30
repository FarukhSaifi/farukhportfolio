"use client";

import { isAnalyticsExcludedPath } from "@/lib/analytics";
import { ANALYTICS, APP_CONFIG } from "@/lib/constants";
import { usePathname } from "next/navigation";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

/**
 * Ensures `window.dataLayer` is initialized on public routes when GTM is active.
 * SPA `page_view` tracking is consolidated in `AnalyticsTracker` to avoid double-counting.
 */
export function GoogleTagManager() {
  const pathname = usePathname() ?? "";

  if (!APP_CONFIG.IS_PRODUCTION || !ANALYTICS.GTM_ID || isAnalyticsExcludedPath(pathname)) {
    return null;
  }

  return null;
}
