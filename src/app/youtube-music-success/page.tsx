"use client";

import { useToast } from "@/hooks/useToast";
import {
  DATABASE_CONFIG,
  ERROR_MESSAGES,
  HTTP_METHODS,
  ROUTES,
  YOUTUBE_MUSIC_CONFIG,
  YOUTUBE_MUSIC_UI,
  musicApiUrl,
} from "@/lib/constants";
import { Button, Column, Heading, Row, Spinner, Text } from "@once-ui-system/core";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Google OAuth callback. Exchanges the code server-side; tokens never reach the browser.
 */
export default function YoutubeMusicSuccessPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { success, error: showError } = useToast();
  const hasExecuted = useRef(false);

  const exchangeCode = useCallback(async () => {
    if (hasExecuted.current) return;
    hasExecuted.current = true;

    try {
      const urlParams = new URLSearchParams(window.location.search);
      const oauthError = urlParams.get(YOUTUBE_MUSIC_CONFIG.QUERY.ERROR);
      const code = urlParams.get(YOUTUBE_MUSIC_CONFIG.QUERY.CODE);
      const state = urlParams.get(YOUTUBE_MUSIC_CONFIG.QUERY.STATE);

      if (oauthError) {
        const message =
          oauthError === YOUTUBE_MUSIC_CONFIG.QUERY.ACCESS_DENIED
            ? ERROR_MESSAGES.YOUTUBE_MUSIC.AUTH_CANCELLED
            : `${ERROR_MESSAGES.YOUTUBE_MUSIC.AUTH_FAILED} (${oauthError}). ${ERROR_MESSAGES.YOUTUBE_MUSIC.DASHBOARD_REDIRECT_HINT}`;
        setError(message);
        showError(YOUTUBE_MUSIC_UI.TOAST_AUTH_FAILED_TITLE, message);
        return;
      }

      if (!code) {
        setError(ERROR_MESSAGES.YOUTUBE_MUSIC.NO_AUTH_CODE);
        return;
      }

      const response = await fetch(
        musicApiUrl("EXCHANGE_CODE", DATABASE_CONFIG.MUSIC_SERVICES.YOUTUBE_MUSIC),
        {
          method: HTTP_METHODS.POST,
          headers: { [YOUTUBE_MUSIC_CONFIG.HEADERS.CONTENT_TYPE]: YOUTUBE_MUSIC_CONFIG.HEADERS.JSON },
          credentials: YOUTUBE_MUSIC_CONFIG.FETCH_CREDENTIALS,
          body: JSON.stringify({ code, state }),
        },
      );

      const payload = await response.json();

      if (!response.ok || !payload.success) {
        const errorMessage = `${ERROR_MESSAGES.YOUTUBE_MUSIC.EXCHANGE_CODE_FAILED_PREFIX}${payload.error || ERROR_MESSAGES.YOUTUBE_MUSIC.AUTH_FAILED}`;
        setError(errorMessage);
        showError(YOUTUBE_MUSIC_UI.TOAST_EXCHANGE_FAILED_TITLE, errorMessage);
        return;
      }

      success(YOUTUBE_MUSIC_UI.TOAST_CONNECTED_TITLE, YOUTUBE_MUSIC_UI.TOKENS_SAVED_MESSAGE);
    } catch (err: unknown) {
      const errorMessage = `Error: ${err instanceof Error ? err.message : ERROR_MESSAGES.GENERAL.UNKNOWN_ERROR}`;
      setError(errorMessage);
      showError(YOUTUBE_MUSIC_UI.TOAST_CONNECTION_ERROR_TITLE, errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [success, showError]);

  useEffect(() => {
    // PKCE cookies are host-bound; keep callback on loopback IP in local dev
    if (window.location.hostname === YOUTUBE_MUSIC_CONFIG.LOCALHOST_HOST) {
      const url = new URL(window.location.href);
      url.hostname = YOUTUBE_MUSIC_CONFIG.LOOPBACK_HOST;
      window.location.replace(url.toString());
      return;
    }

    exchangeCode();
  }, [exchangeCode]);

  if (isLoading) {
    return (
      <Column center fillWidth padding="xl" gap="xl" style={{ minHeight: "65vh" }}>
        <Column background="surface" border radius="l" padding="xl" gap="l" horizontal="center">
          <Spinner size="l" />
          <Heading variant="display-strong-l">{YOUTUBE_MUSIC_UI.LOADING_PROCESSING}</Heading>
          <Text variant="body-default-l" onBackground="neutral-weak">
            {YOUTUBE_MUSIC_UI.LOADING_EXCHANGING}
          </Text>
        </Column>
      </Column>
    );
  }

  if (error) {
    return (
      <Column center fillWidth padding="xl" gap="xl" style={{ minHeight: "65vh" }}>
        <Column
          background="accent-alpha-weak"
          border="accent-alpha-medium"
          radius="l"
          padding="xl"
          gap="l"
          horizontal="center"
          maxWidth="m"
        >
          <Heading variant="heading-strong-l" onBackground="accent-strong">
            {YOUTUBE_MUSIC_UI.ERROR_TITLE}
          </Heading>
          <Text variant="body-default-m" onBackground="accent-strong" align="center">
            {error}
          </Text>
          <Row gap="m" wrap horizontal="center">
            <Button href={ROUTES.ADMIN}>{YOUTUBE_MUSIC_UI.GO_TO_ADMIN}</Button>
            <Button href={musicApiUrl("AUTH", DATABASE_CONFIG.MUSIC_SERVICES.YOUTUBE_MUSIC)} variant="secondary">
              {YOUTUBE_MUSIC_UI.TRY_AGAIN}
            </Button>
          </Row>
        </Column>
      </Column>
    );
  }

  return (
    <Column center fillWidth padding="xl" gap="xl" style={{ minHeight: "55vh" }}>
      <Column background="surface" border radius="l" padding="xl" gap="l" horizontal="center" maxWidth="m">
        <Heading variant="display-strong-l">{YOUTUBE_MUSIC_UI.SUCCESS_TITLE}</Heading>
        <Text variant="body-default-l" onBackground="neutral-weak" align="center">
          {YOUTUBE_MUSIC_UI.TOKENS_SAVED_MESSAGE}
        </Text>
        <Button href={`${ROUTES.ADMIN}?tab=youtube-music`}>{YOUTUBE_MUSIC_UI.GO_TO_ADMIN}</Button>
      </Column>
    </Column>
  );
}
