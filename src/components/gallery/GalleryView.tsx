"use client";

import { gallery } from "@/resources";
import { Column, MasonryGrid, Media, Text } from "@once-ui-system/core";

export default function GalleryView() {
  if (gallery.images.length === 0) {
    return (
      <Column fillWidth paddingY="64" horizontal="center">
        <Text variant="body-default-m" onBackground="neutral-weak">
          No photos have been published yet.
        </Text>
      </Column>
    );
  }

  return (
    <MasonryGrid columns={2} s={{ columns: 1 }}>
      {gallery.images.map((image, index) => (
        <Media
          enlarge
          priority={index < 2}
          sizes="(max-width: 560px) 100vw, 50vw"
          key={image.src}
          radius="m"
          aspectRatio={image.orientation === "horizontal" ? "16 / 9" : "3 / 4"}
          src={image.src}
          alt={image.alt}
        />
      ))}
    </MasonryGrid>
  );
}
