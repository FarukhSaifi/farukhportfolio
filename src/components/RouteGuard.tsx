"use client";

import NotFound from "@/app/not-found";
import { API_ENDPOINTS, isAuthRequiredPath, ROUTE_GUARD_UI, ROUTES } from "@/lib/constants";
import type { RouteGuardProps } from "@/lib/interfaces";
import { protectedRoutes, routes } from "@/resources";
import { Button, Column, Heading, PasswordInput, Spinner } from "@once-ui-system/core";
import { usePathname, useRouter } from "next/navigation";
import { type FormEvent, useEffect, useMemo, useState } from "react";

function normalizePath(pathname: string): string {
  return pathname !== "/" && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

function isRouteEnabled(pathname: string): boolean {
  const normalized = normalizePath(pathname);
  if (normalized === "/index") {
    return Boolean(routes[ROUTES.HOME]);
  }

  if (normalized in routes) {
    return routes[normalized as keyof typeof routes];
  }

  const dynamicRoutes = [ROUTES.BLOG, ROUTES.WORK, ROUTES.ADMIN, ROUTES.SPOTIFY_AUTH, ROUTES.SPOTIFY_SUCCESS, ROUTES.YOUTUBE_MUSIC_SUCCESS] as const;

  for (const route of dynamicRoutes) {
    if ((normalized === route || normalized.startsWith(`${route}/`)) && routes[route]) {
      return true;
    }
  }

  return false;
}

function requiresRouteAuth(pathname: string): boolean {
  const normalized = normalizePath(pathname);
  return isAuthRequiredPath(normalized) || Boolean(protectedRoutes[normalized as keyof typeof protectedRoutes]);
}

async function fetchAuthStatus(signal: AbortSignal): Promise<boolean> {
  const response = await fetch(API_ENDPOINTS.AUTH.CHECK_AUTH, { signal });
  if (!response.ok) return false;

  const data = (await response.json()) as { success?: boolean; data?: { isAuthenticated?: boolean } };
  return Boolean(data.success && data.data?.isAuthenticated);
}

const RouteGuard: React.FC<RouteGuardProps> = ({ children }) => {
  const rawPathname = usePathname();
  const router = useRouter();
  // usePathname() can be null/"" during SSR / first client paint (especially `/` on Vercel).
  // Do not treat an unresolved path as disabled — that flashed <NotFound /> before the real page.
  const pathnameReady = Boolean(rawPathname && rawPathname.length > 0);
  const pathname = pathnameReady ? rawPathname! : ROUTES.HOME;

  const routeEnabled = useMemo(() => isRouteEnabled(pathname), [pathname]);
  const isPasswordRequired = pathnameReady && requiresRouteAuth(pathname);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);
  // Initialize from isPasswordRequired so protected routes start on the spinner, not the form.
  const [authChecking, setAuthChecking] = useState(isPasswordRequired);
  const [submitting, setSubmitting] = useState(false);
  const [prevPasswordRequired, setPrevPasswordRequired] = useState(isPasswordRequired);

  // Sync when entering a protected route (avoids password-form flash before the effect runs).
  if (isPasswordRequired !== prevPasswordRequired) {
    setPrevPasswordRequired(isPasswordRequired);
    if (isPasswordRequired) {
      setAuthChecking(true);
      setIsAuthenticated(false);
      setError(undefined);
    } else {
      setAuthChecking(false);
      setIsAuthenticated(false);
      setError(undefined);
    }
  }

  useEffect(() => {
    if (!isPasswordRequired) {
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    setAuthChecking(true);
    setIsAuthenticated(false);

    fetchAuthStatus(controller.signal)
      .then((authenticated) => {
        setIsAuthenticated(authenticated);
      })
      .catch(() => {
        setIsAuthenticated(false);
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
        setAuthChecking(false);
      });

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [isPasswordRequired]);

  const handlePasswordSubmit = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const response = await fetch(API_ENDPOINTS.AUTH.AUTHENTICATE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (response.ok) {
        setIsAuthenticated(true);
        setError(undefined);
        // Server pages (e.g. /admin) render nothing without a session cookie. Re-fetch the RSC
        // payload now that the cookie is set, otherwise `children` stays as the stale empty render.
        router.refresh();
      } else {
        setError(ROUTE_GUARD_UI.INCORRECT_PASSWORD);
      }
    } catch {
      setError(ROUTE_GUARD_UI.INCORRECT_PASSWORD);
    } finally {
      setSubmitting(false);
    }
  };

  // Only block with 404 once the path is known and the route is disabled in config.
  if (pathnameReady && !routeEnabled) {
    return <NotFound />;
  }

  // Public routes: no auth spinner / password gate.
  if (!isPasswordRequired) {
    return <>{children}</>;
  }

  if (authChecking) {
    return (
      <Column fillWidth paddingY="128" horizontal="center">
        <Spinner />
      </Column>
    );
  }

  if (!isAuthenticated) {
    return (
      <Column paddingY="128" maxWidth={24} gap="24" center>
        <Heading align="center" wrap="balance">
          {ROUTE_GUARD_UI.PASSWORD_PROTECTED}
        </Heading>
        <form onSubmit={handlePasswordSubmit} style={{ width: "100%" }}>
          <Column fillWidth gap="8" horizontal="center">
            <PasswordInput
              id="password"
              label={ROUTE_GUARD_UI.PASSWORD_LABEL}
              value={password}
              disabled={submitting}
              onChange={(e) => setPassword(e.target.value)}
              errorMessage={error}
            />
            <Button type="submit" loading={submitting}>
              {ROUTE_GUARD_UI.SUBMIT}
            </Button>
          </Column>
        </form>
      </Column>
    );
  }

  return <>{children}</>;
};

export { RouteGuard };
