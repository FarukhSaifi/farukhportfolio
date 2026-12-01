"use client";

import {
  DATABASE_CONFIG,
  ERROR_MESSAGES,
  SPOTIFY_AUTH_ERROR,
  SPOTIFY_CONFIG,
  SPOTIFY_UI,
  musicApiUrl,
} from "@/lib/constants";
import { Button, Column, Heading, Spinner, Text } from "@once-ui-system/core";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function SpotifyAuthPageContent() {
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Spotify rejects localhost; PKCE cookies are host-bound — stay on loopback IP locally
    if (window.location.hostname === SPOTIFY_CONFIG.LOCALHOST_HOST) {
      const url = new URL(window.location.href);
      url.hostname = SPOTIFY_CONFIG.LOOPBACK_HOST;
      window.location.replace(url.toString());
      return;
    }

    if (searchParams) {
      setError(searchParams.get(SPOTIFY_CONFIG.QUERY.ERROR));
      setMessage(searchParams.get(SPOTIFY_CONFIG.QUERY.MESSAGE));
    }
  }, [searchParams]);

  const handleAuth = () => {
    setIsLoading(true);
    const authUrl = new URL(musicApiUrl("AUTH", DATABASE_CONFIG.MUSIC_SERVICES.SPOTIFY), window.location.origin);
    window.location.href = authUrl.toString();
  };

  if (isLoading) {
    return (
      <Column center fillWidth padding="xl" gap="xl" style={{ minHeight: "65vh" }}>
        <Column background="surface" border radius="l" padding="xl" gap="l" horizontal="center">
          <Spinner size="l" />
          <Heading variant="display-strong-l">{SPOTIFY_UI.AUTH_LOADING}</Heading>
          <Text variant="body-default-l" onBackground="neutral-weak">
            {SPOTIFY_UI.AUTH_PLEASE_WAIT}
          </Text>
        </Column>
      </Column>
    );
  }

  return (
    <Column center fillWidth padding="xl" gap="xl" style={{ minHeight: "65vh" }}>
      <Column
        background="surface"
        border="neutral-alpha-medium"
        radius="l"
        padding="xl"
        gap="l"
        horizontal="center"
        maxWidth="m"
      >
        <Heading variant="display-strong-l">{SPOTIFY_UI.AUTH_TITLE}</Heading>
        {error ? (
          <Column
            background="accent-alpha-weak"
            border="accent-alpha-medium"
            radius="m"
            padding="l"
            gap="m"
            horizontal="center"
            fillWidth
          >
            <Heading as="h2" variant="heading-strong-m" onBackground="accent-strong">
              {SPOTIFY_UI.AUTH_ERROR_TITLE}
            </Heading>

            {error === SPOTIFY_AUTH_ERROR.AUTH_FAILED && (
              <Text variant="body-default-m" onBackground="accent-strong" align="center">
                {ERROR_MESSAGES.SPOTIFY.AUTH_CANCELLED}
              </Text>
            )}

            {error === SPOTIFY_AUTH_ERROR.NO_CODE && (
              <Text variant="body-default-m" onBackground="accent-strong" align="center">
                {ERROR_MESSAGES.SPOTIFY.NO_CODE_RECEIVED}
              </Text>
            )}

            {error === SPOTIFY_AUTH_ERROR.TOKEN_EXCHANGE_FAILED && (
              <Text variant="body-default-m" onBackground="accent-strong" align="center">
                {ERROR_MESSAGES.SPOTIFY.TOKEN_EXCHANGE_FAILED_PREFIX}
                {message}
              </Text>
            )}

            <Button onClick={handleAuth} size="l">
              {SPOTIFY_UI.AUTH_TRY_AGAIN}
            </Button>
          </Column>
        ) : (
          <Column gap="l" horizontal="center" fillWidth>
            <Text variant="body-default-l" onBackground="neutral-strong" align="center">
              {SPOTIFY_UI.AUTH_INTRO}
            </Text>

            <Text variant="body-default-m" onBackground="neutral-weak" align="center">
              {SPOTIFY_UI.AUTH_INTRO_DETAIL}
            </Text>

            <Text variant="body-default-s" onBackground="neutral-weak" align="center">
              {SPOTIFY_UI.AUTH_ADMIN_NOTE}
            </Text>

            <Column
              background="neutral-alpha-weak"
              border="neutral-alpha-medium"
              radius="m"
              padding="l"
              gap="m"
              fillWidth
            >
              <Text variant="body-default-s" onBackground="neutral-strong">
                <strong>{SPOTIFY_UI.AUTH_REQUIRED_PERMISSIONS}</strong>
              </Text>
              <Column as="ul" gap="xs" paddingLeft="20">
                <Text as="li" variant="body-default-xs" onBackground="neutral-weak">
                  {SPOTIFY_UI.AUTH_PERMISSION_CURRENTLY_PLAYING}
                </Text>
                <Text as="li" variant="body-default-xs" onBackground="neutral-weak">
                  {SPOTIFY_UI.AUTH_PERMISSION_PLAYBACK_STATE}
                </Text>
                <Text as="li" variant="body-default-xs" onBackground="neutral-weak">
                  {SPOTIFY_UI.AUTH_PERMISSION_RECENTLY_PLAYED}
                </Text>
              </Column>
            </Column>

            <Text variant="body-default-xs" onBackground="neutral-weak" align="center">
              {SPOTIFY_UI.AUTH_AFTER_MESSAGE}
            </Text>

            <Button onClick={handleAuth} size="l">
              {SPOTIFY_UI.AUTH_AUTHORIZE_BUTTON}
            </Button>
          </Column>
        )}
      </Column>
    </Column>
  );
}

export default function SpotifyAuthPage() {
  return (
    <Suspense
      fallback={
        <Column center fillWidth padding="xl" gap="xl" style={{ minHeight: "65vh" }}>
          <Column background="surface" border radius="l" padding="xl" gap="l" horizontal="center">
            <Spinner size="l" />
            <Heading variant="display-strong-l">{SPOTIFY_UI.AUTH_LOADING}</Heading>
            <Text variant="body-default-l" onBackground="neutral-weak">
              {SPOTIFY_UI.AUTH_PLEASE_WAIT}
            </Text>
          </Column>
        </Column>
      }
    >
      <SpotifyAuthPageContent />
    </Suspense>
  );
}
