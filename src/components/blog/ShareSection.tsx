"use client";

import { useAnalytics } from "@/context/AnalyticsContext";
import { SOCIAL_SHARE_PLATFORMS } from "@/lib/constants";
import type { ShareSectionProps } from "@/lib/interfaces";
import { socialSharing } from "@/resources";
import { Button, Row, Text, useToast } from "@once-ui-system/core";

export function ShareSection({ title, url }: ShareSectionProps) {
  const { addToast } = useToast();
  const { trackShare } = useAnalytics();
  // Don't render if sharing is disabled
  if (!socialSharing.display) {
    return null;
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      trackShare({
        method: "copy_link",
        content_type: "blog_post",
        item_id: url,
        element_text: "Copy link",
      });
      addToast({
        variant: "success",
        message: "Link copied to clipboard",
      });
    } catch (err) {
      console.error("Failed to copy: ", err);
      addToast({
        variant: "danger",
        message: "Failed to copy link",
      });
    }
  };

  // Get enabled platforms
  const enabledPlatforms = Object.entries(socialSharing.platforms)
    .filter(([_, enabled]) => enabled && _ !== "copyLink")
    .map(([platformKey]) => ({
      key: platformKey,
      ...SOCIAL_SHARE_PLATFORMS[platformKey],
    }))
    .filter((platform) => platform.name); // Filter out platforms that don't exist in our definitions

  return (
    <Row fillWidth center gap="16" marginTop="32" marginBottom="16" wrap>
      <Text variant="label-default-m" onBackground="neutral-weak">
        Share this post:
      </Text>
      <Row themeBorder="rounded" gap="16" horizontal="center" wrap>
        {enabledPlatforms.map((platform) => (
          <Button
            key={platform.key}
            variant="secondary"
            size="s"
            href={platform.generateUrl(title, url)}
            prefixIcon={platform.icon}
            aria-label={`Share on ${platform.label}`}
            data-analytics-tracked
            onClick={() =>
              trackShare({
                method: platform.name,
                content_type: "blog_post",
                item_id: url,
                link_url: platform.generateUrl(title, url),
                element_text: platform.label,
              })
            }
          />
        ))}

        {socialSharing.platforms.copyLink && (
          <Button variant="secondary" size="s" onClick={handleCopy} prefixIcon="openLink" aria-label="Copy link to clipboard" data-analytics-tracked />
        )}
      </Row>
    </Row>
  );
}
