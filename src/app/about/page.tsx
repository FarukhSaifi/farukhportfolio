import styles from "@/components/about/about.module.scss";
import SpotifyStatusNotification from "@/components/about/SpotifyStatusNotification";
import TableOfContents from "@/components/about/TableOfContents";
import NowPlaying from "@/components/NowPlaying";
import { API_ENDPOINTS, ROUTES } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";
import { about, baseURL, person, sameAs, social } from "@/resources";
import {
  Avatar,
  Button,
  Column,
  Heading,
  Icon,
  IconButton,
  Media,
  Row,
  Schema,
  SmartLink,
  Tag,
  Text,
} from "@once-ui-system/core";
import React from "react";

export async function generateMetadata() {
  return buildPageMetadata({
    title: about.title,
    description: about.description,
    image: `${API_ENDPOINTS.OG_GENERATE}?title=${encodeURIComponent(about.title)}`,
    path: about.path,
  });
}

export default function About() {
  const structure = [
    {
      title: about.intro.title,
      display: about.intro.display,
      items: [],
    },
    {
      title: about.work.title,
      display: about.work.display,
      items: about.work.experiences.map((experience) => experience.company),
    },
    {
      title: about.studies.title,
      display: about.studies.display,
      items: about.studies.institutions.map((institution) => institution.name),
    },
    {
      title: about.technical.title,
      display: about.technical.display,
      items: about.technical.skills.map((skill) => skill.title),
    },
  ];
  return (
    <Column maxWidth="m">
      <SpotifyStatusNotification />
      <Schema
        as="aboutPage"
        baseURL={baseURL}
        title={about.title}
        description={about.description}
        path={about.path}
        sameAs={Object.values(sameAs).filter(Boolean)}
        image={`${API_ENDPOINTS.OG_GENERATE}?title=${encodeURIComponent(about.title)}`}
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      {about.tableOfContent.display && <TableOfContents structure={structure} about={about} />}
      <Row fillWidth s={{ direction: "column" }} horizontal="center">
        {about.avatar.display && (
          <Column
            top="64"
            fitHeight
            position="sticky"
            s={{ position: "relative", style: { top: "auto" } }}
            xs={{ style: { top: "auto" } }}
            minWidth="160"
            paddingX="l"
            paddingBottom="xl"
            gap="m"
            flex={3}
            horizontal="center"
          >
            <Avatar src={person.avatar} size="xl" />
            {person.languages && person.languages.length > 0 && (
              <Row wrap gap="8">
                {person.languages.map((language) => (
                  <Tag key={language} size="l">
                    {language}
                  </Tag>
                ))}
              </Row>
            )}
            {/* Spotify Now Playing Banner */}
            <NowPlaying />
          </Column>
        )}
        <Column className={styles.blockAlign} flex={9} maxWidth={40}>
          <Column
            id={about.intro.title}
            fillWidth
            minHeight="160"
            vertical="center"
            marginBottom="32"
            data-analytics-section="about-hero"
            data-analytics-section-name="About intro"
            data-analytics-contact="about"
          >
            {about.calendar.display && (
              <SmartLink
                href={about.calendar.link}
                aria-label="Schedule a call"
                data-analytics-cta="schedule-call"
                className={styles.blockAlign}
                style={{ width: "fit-content", textDecoration: "none", marginBottom: "var(--static-space-16)" }}
              >
                <Row
                  fitWidth
                  border="brand-alpha-medium"
                  background="brand-alpha-weak"
                  radius="full"
                  padding="4"
                  gap="8"
                  vertical="center"
                  style={{
                    backdropFilter: "blur(var(--static-space-1))",
                  }}
                >
                  <Icon paddingLeft="12" name="calendar" onBackground="brand-weak" />
                  <Text paddingX="8" variant="label-default-s" onBackground="neutral-strong">
                    Schedule a call
                  </Text>
                  <Icon paddingRight="12" name="chevronRight" onBackground="brand-weak" />
                </Row>
              </SmartLink>
            )}
            <Heading className={styles.textAlign} variant="display-strong-xl">
              {person.name}
            </Heading>
            <Text className={styles.textAlign} variant="display-default-xs" onBackground="neutral-weak">
              {person.role}
            </Text>
            {social.length > 0 && (
              <Row
                className={styles.blockAlign}
                paddingTop="20"
                paddingBottom="8"
                gap="8"
                wrap
                horizontal="center"
                fitWidth
                themeBorder="rounded"
              >
                {social
                  .filter((item) => item.essential)
                  .map(
                    (item) =>
                      item.link && (
                        <React.Fragment key={item.name}>
                          <Row s={{ hide: true }}>
                            <Button
                              key={item.name}
                              href={item.link}
                              prefixIcon={item.icon}
                              label={item.name}
                              size="s"
                              weight="default"
                              variant="secondary"
                            />
                          </Row>
                          <Row hide s={{ hide: false }}>
                            <IconButton
                              size="l"
                              key={`${item.name}-icon`}
                              href={item.link}
                              icon={item.icon}
                              variant="secondary"
                              aria-label={item.name}
                            />
                          </Row>
                        </React.Fragment>
                      ),
                  )}
              </Row>
            )}
          </Column>

          {about.intro.display && (
            <Column
              textVariant="body-default-l"
              fillWidth
              gap="m"
              marginBottom="xl"
              data-analytics-section="about-bio"
              data-analytics-section-name="About bio"
            >
              {about.intro.description}
            </Column>
          )}

          {about.work.display && (
            <>
              <Heading as="h2" id={about.work.title} variant="display-strong-s" marginBottom="m">
                {about.work.title}
              </Heading>
              <Column
                fillWidth
                gap="l"
                marginBottom="40"
                data-analytics-section="about-work"
                data-analytics-section-name="Work experience"
              >
                {about.work.experiences.map((experience) => {
                  const getNodeText = (node: React.ReactNode): string => {
                    if (typeof node === "string" || typeof node === "number") return String(node);
                    if (Array.isArray(node)) return node.map(getNodeText).join("");
                    if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
                      return getNodeText(node.props.children);
                    }
                    return "";
                  };

                  return (
                    <Column key={`${experience.company}-${experience.role}-${experience.timeframe}`} fillWidth>
                      <Row fillWidth horizontal="between" vertical="end" marginBottom="4" wrap gap="8">
                        <Heading as="h3" id={experience.company} variant="heading-strong-l">
                          {experience.company}
                        </Heading>
                        <Text variant="heading-default-xs" onBackground="neutral-weak">
                          {experience.timeframe}
                        </Text>
                      </Row>
                      <Text variant="body-default-s" onBackground="brand-weak" marginBottom="m">
                        {experience.role}
                      </Text>
                      <Column as="ul" gap="16">
                        {experience.achievements.map((achievement: React.ReactNode) => (
                          <Text
                            as="li"
                            variant="body-default-m"
                            key={`${experience.company}-${getNodeText(achievement).slice(0, 64)}`}
                          >
                            {achievement}
                          </Text>
                        ))}
                      </Column>
                      {experience.images && experience.images.length > 0 && (
                        <Row fillWidth paddingTop="m" paddingLeft="40" gap="12" wrap>
                          {experience.images.map((image, index) => (
                            <Row
                              key={image.src}
                              border="neutral-medium"
                              radius="m"
                              minWidth={image.width}
                              height={image.height}
                            >
                              <Media
                                enlarge
                                priority={index < 2}
                                radius="m"
                                sizes={image.width.toString()}
                                alt={image.alt || "Experience image"}
                                src={image.src}
                              />
                            </Row>
                          ))}
                        </Row>
                      )}
                    </Column>
                  );
                })}
              </Column>
            </>
          )}

          {about.studies.display && (
            <>
              <Heading as="h2" id={about.studies.title} variant="display-strong-s" marginBottom="m">
                {about.studies.title}
              </Heading>
              <Column
                fillWidth
                gap="l"
                marginBottom="40"
                data-analytics-section="about-studies"
                data-analytics-section-name="Studies"
              >
                {about.studies.institutions.map((institution) => (
                  <Column key={institution.name} fillWidth gap="4">
                    <Heading as="h3" id={institution.name} variant="heading-strong-l">
                      {institution.name}
                    </Heading>
                    <Text variant="heading-default-xs" onBackground="neutral-weak">
                      {institution.description}
                    </Text>
                  </Column>
                ))}
              </Column>
            </>
          )}

          {about.technical.display && (
            <>
              <Heading as="h2" id={about.technical.title} variant="display-strong-s" marginBottom="40">
                {about.technical.title}
              </Heading>
              <Column
                fillWidth
                gap="l"
                data-analytics-section="about-skills"
                data-analytics-section-name="Technical skills"
              >
                {about.technical.skills.map((skill) => (
                  <Column key={skill.title} fillWidth gap="4">
                    <Heading as="h3" id={skill.title} variant="heading-strong-l">
                      {skill.title}
                    </Heading>
                    <Text variant="body-default-m" onBackground="neutral-weak">
                      {skill.description}
                    </Text>
                    {skill.tags && skill.tags.length > 0 && (
                      <Row wrap gap="8" paddingTop="8">
                        {skill.tags.map((tag) => (
                          <Tag key={`${skill.title}-${tag.name}`} size="l" prefixIcon={tag.icon}>
                            {tag.name}
                          </Tag>
                        ))}
                      </Row>
                    )}
                    {skill.images && skill.images.length > 0 && (
                      <Row fillWidth paddingTop="m" gap="12" wrap>
                        {skill.images.map((image) => (
                          <Row
                            key={image.src}
                            border="neutral-medium"
                            radius="m"
                            minWidth={image.width}
                            height={image.height}
                          >
                            <Media enlarge radius="m" sizes={image.width.toString()} alt={image.alt} src={image.src} />
                          </Row>
                        ))}
                      </Row>
                    )}
                  </Column>
                ))}
              </Column>
            </>
          )}
          <Row fillWidth gap="12" paddingTop="xl" wrap>
            {about.calendar.display && (
              <Button href={about.calendar.link} size="m" prefixIcon="calendar" data-analytics-cta="about-footer-call">
                Schedule a call
              </Button>
            )}
            <Button href={ROUTES.WORK} variant="secondary" size="m" arrowIcon data-analytics-cta="about-footer-work">
              Explore projects
            </Button>
          </Row>
        </Column>
      </Row>
    </Column>
  );
}
