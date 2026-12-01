"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

function ScrollToHashInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname ?? ""}?${searchParams?.toString() ?? ""}`;

  useEffect(() => {
    if (!routeKey) return;

    const scrollToCurrentHash = () => {
      const hash = window.location.hash;
      if (!hash) return;

      const rawId = hash.slice(1);
      let id = rawId;
      try {
        id = decodeURIComponent(rawId);
      } catch {
        // Keep raw hash identifier if percent-decoding fails
      }

      const element = document.getElementById(id);
      if (!element) return;

      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      element.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    };

    scrollToCurrentHash();
    window.addEventListener("hashchange", scrollToCurrentHash);
    return () => {
      window.removeEventListener("hashchange", scrollToCurrentHash);
    };
  }, [routeKey]);

  return null;
}

/** Suspense keeps `useSearchParams` from opting blog and work pages out of static generation. */
export function ScrollToHash() {
  return (
    <Suspense fallback={null}>
      <ScrollToHashInner />
    </Suspense>
  );
}
