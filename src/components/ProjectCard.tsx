"use client";

import styles from "@/components/LazyMedia.module.scss";
import { useAnalytics } from "@/context/AnalyticsContext";
import { Carousel, Column, Heading, RevealFx, Row, SmartLink, Text } from "@once-ui-system/core";
import classNames from "classnames";
import { useEffect, useRef, useState } from "react";

interface ProjectCardProps {
  href: string;
  priority?: boolean;
  images: string[];
  title: string;
  content: string;
  description: string;
  link: string;
  index?: number;
}

function LazyProjectCarousel({ images, title, priority }: { images: string[]; title: string; priority?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [mediaReady, setMediaReady] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "120px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if ((!inView && !priority) || images.length === 0) return;

    const img = containerRef.current?.querySelector("img");
    if (img?.complete) {
      setMediaReady(true);
    }
  }, [inView, priority, images]);

  if (images.length === 0) {
    return <Column fillWidth radius="l" background="neutral-alpha-weak" aspectRatio="16 / 9" aria-hidden />;
  }

  const shouldLoad = inView || Boolean(priority);
  const showSkeleton = !shouldLoad || !mediaReady;

  return (
    <div ref={containerRef} className={styles.container}>
      {showSkeleton && (
        <div
          className={classNames(
            styles.skeleton,
            shouldLoad && styles.skeletonOverlay,
            mediaReady && styles.skeletonHidden,
          )}
          aria-hidden
        />
      )}
      {shouldLoad && (
        <div
          className={classNames(styles.mediaWrap, mediaReady && styles.mediaWrapVisible)}
          onLoad={() => setMediaReady(true)}
          onError={() => setMediaReady(true)}
        >
          <Carousel
            revealedByDefault
            aspectRatio="16 / 9"
            priority={priority}
            sizes="(max-width: 768px) 100vw, 480px"
            translateY="8"
            items={images.map((image) => ({
              slide: image,
              alt: title,
            }))}
          />
        </div>
      )}
    </div>
  );
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  href,
  images = [],
  title,
  content,
  description,
  link,
  priority,
  index = 0,
}) => {
  const { trackProjectView } = useAnalytics();
  const revealDelay = Math.min(index * 80, 480);

  return (
    <RevealFx fillWidth translateY="12" delay={revealDelay} speed="fast" revealedByDefault={index === 0}>
      <Column fillWidth gap="m">
        <LazyProjectCarousel images={images} title={title} priority={priority} />
        <Column fillWidth paddingX="s" paddingTop="12" paddingBottom="24" gap="m">
          {title && (
            <Heading as="h2" wrap="balance" variant="heading-strong-l">
              {title}
            </Heading>
          )}
          {description?.trim() && (
            <Text
              variant="body-default-s"
              onBackground="neutral-weak"
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {description}
            </Text>
          )}
          {(content?.trim() || link) && (
            <Row gap="24" wrap>
              {content?.trim() && (
                <SmartLink
                  suffixIcon="arrowRight"
                  href={href}
                  data-analytics-tracked
                  onClick={() =>
                    trackProjectView({
                      project_title: title,
                      project_slug: href,
                      link_url: href,
                      element_text: "About this project",
                      engagement_type: "about",
                    })
                  }
                >
                  <Text variant="body-default-s">About this project</Text>
                </SmartLink>
              )}
              {link && (
                <SmartLink
                  suffixIcon="arrowUpRightFromSquare"
                  href={link}
                  aria-label={`View project ${title}`}
                  data-analytics-tracked
                  onClick={() =>
                    trackProjectView({
                      project_title: title,
                      link_url: link,
                      element_text: "View project",
                      engagement_type: "external",
                    })
                  }
                >
                  <Text variant="body-default-s">View project</Text>
                </SmartLink>
              )}
            </Row>
          )}
        </Column>
      </Column>
    </RevealFx>
  );
};
