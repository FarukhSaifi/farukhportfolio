"use client";

import { usePriorityMusicNowPlaying } from "@/hooks/useMusicNowPlaying";
import { APPLE_MUSIC_UI, DATABASE_CONFIG, NOW_PLAYING_UI, SPOTIFY_UI } from "@/lib/constants";
import type { MusicDisplaySource } from "@/lib/interfaces";
import { Avatar, Button, Column, RevealFx, Row, Spinner, Text } from "@once-ui-system/core";
import { useState } from "react";
import MarqueeTextCSS from "./MarqueeTextCSS";

function statusLabelFor(isPlaying: boolean, source: MusicDisplaySource | null | undefined): string {
  if (isPlaying) {
    return SPOTIFY_UI.CURRENTLY_LISTENING_LABEL;
  }
  if (source === DATABASE_CONFIG.MUSIC_SERVICES.APPLE_MUSIC) {
    return APPLE_MUSIC_UI.LAST_PLAYED_LABEL;
  }
  return SPOTIFY_UI.LAST_PLAYED_LABEL;
}

/**
 * About-page currently listening / last-played widget.
 * Uses `/api/music/public-now-playing?service=all`:
 * Spotify live → freshest non–YouTube Music last-played within 30 min; else hidden.
 * Never shows youtube_music-labeled rows.
 */
export default function NowPlaying() {
  const { payload, loading, source } = usePriorityMusicNowPlaying();
  const [hover, setHover] = useState(false);

  if (loading) {
    return (
      <Row gap="s" vertical="center">
        <Spinner size="s" />
      </Row>
    );
  }

  // About never surfaces YouTube Music (live or last-played).
  if (!payload?.track || source === DATABASE_CONFIG.MUSIC_SERVICES.YOUTUBE_MUSIC) {
    return null;
  }

  const track = payload.track;
  const showLiveBadge = Boolean(payload.isPlaying);
  const statusLabel = statusLabelFor(showLiveBadge, source);
  const unoptimizedImage = NOW_PLAYING_UI.UNOPTIMIZED_IMAGE_HOST_MARKERS.some((marker) =>
    track.imageUrl.includes(marker),
  );
  const hoverPanel = NOW_PLAYING_UI.HOVER_PANEL;

  return (
    <Column
      style={{ display: "inline-block" }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setHover(false);
        }
      }}
    >
      <RevealFx translateY="12" delay={400} horizontal="start" revealedByDefault>
        <Column gap="4" horizontal="center">
          <Text variant="label-default-s" onBackground={showLiveBadge ? "brand-weak" : "neutral-weak"}>
            {statusLabel}
          </Text>
          <Button
            id={NOW_PLAYING_UI.BUTTON_ID}
            data-border="rounded"
            href={track.songUrl || undefined}
            variant="secondary"
            size="l"
            arrowIcon={Boolean(track.songUrl)}
          >
            <Row gap="8" vertical="center">
              {track.imageUrl ? (
                <Avatar
                  marginLeft={-0.5}
                  marginRight="8"
                  src={track.imageUrl}
                  size="l"
                  unoptimized={unoptimizedImage}
                />
              ) : null}
              <Column gap="2">
                <MarqueeTextCSS maxWidth={NOW_PLAYING_UI.MARQUEE_MAX_WIDTH_BUTTON}>{track.title}</MarqueeTextCSS>
                {showLiveBadge && track.artist ? (
                  <Text variant="body-default-xs" onBackground="neutral-weak">
                    <MarqueeTextCSS maxWidth={NOW_PLAYING_UI.MARQUEE_MAX_WIDTH_BUTTON}>{track.artist}</MarqueeTextCSS>
                  </Text>
                ) : null}
              </Column>
            </Row>
          </Button>
        </Column>
      </RevealFx>

      {hover ? (
        <Column
          background="surface"
          border
          radius="m"
          padding="12"
          style={{
            position: "absolute",
            top: hoverPanel.TOP,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: hoverPanel.Z_INDEX,
            width: "min(260px, calc(100vw - 32px))",
            boxShadow: hoverPanel.BOX_SHADOW,
          }}
        >
          <Row gap="12" vertical="center">
            {track.imageUrl ? <Avatar src={track.imageUrl} size="l" unoptimized={unoptimizedImage} /> : null}
            <Column gap="4">
              <Text variant="label-default-xs" onBackground="neutral-weak">
                {statusLabel}
              </Text>
              <Text variant="label-strong-s" onBackground="neutral-strong">
                <MarqueeTextCSS maxWidth={NOW_PLAYING_UI.MARQUEE_MAX_WIDTH_HOVER}>{track.title}</MarqueeTextCSS>
              </Text>
              <Text variant="body-default-xs" onBackground="neutral-weak">
                <MarqueeTextCSS maxWidth={NOW_PLAYING_UI.MARQUEE_MAX_WIDTH_HOVER}>{track.artist}</MarqueeTextCSS>
              </Text>
              <Text variant="body-default-xs" onBackground="neutral-weak">
                <MarqueeTextCSS maxWidth={NOW_PLAYING_UI.MARQUEE_MAX_WIDTH_HOVER}>{track.album}</MarqueeTextCSS>
              </Text>
            </Column>
          </Row>
        </Column>
      ) : null}
    </Column>
  );
}
