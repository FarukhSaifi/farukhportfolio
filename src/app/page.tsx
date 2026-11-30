import { Posts } from "@/components/blog/Posts";
import { API_ENDPOINTS, ROUTES } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";
import { about, baseURL, home, person, routes, sameAs } from "@/resources";
import {
  Avatar,
  Badge,
  Button,
  Column,
  Heading,
  Line,
  RevealFx,
  Row,
  Schema,
  SmartLink,
  Text,
} from "@once-ui-system/core";
import dynamic from "next/dynamic";

const Mailchimp = dynamic(() => import("@/components").then((mod) => mod.Mailchimp));

export async function generateMetadata() {
  return buildPageMetadata({
    title: home.title,
    description: home.description,
    path: home.path,
    image: home.image,
    keywords: [
      person.name,
      "Software Engineer",
      "Senior Software Engineer",
      "React",
      "Next.js",
      "TypeScript",
      "Node.js",
      "Agentic AI",
      "Full Stack Developer",
      "New Delhi",
    ],
  });
}

export default function Home() {
  const socialSameAs = Object.values(sameAs).filter(Boolean);

  return (
    <Column maxWidth="m" gap="xl" paddingY="12" horizontal="center">
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={home.path}
        title={home.title}
        description={home.description}
        image={`${API_ENDPOINTS.OG_GENERATE}?title=${encodeURIComponent(home.title)}`}
        sameAs={socialSameAs}
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <Column fillWidth horizontal="center" gap="m" data-analytics-section="hero" data-analytics-section-name="Hero">
        <Column maxWidth="s" horizontal="center" align="center">
          {home.featured.display && (
            <RevealFx revealedByDefault={true} fillWidth horizontal="center" paddingTop="16" paddingBottom="32">
              <Badge
                background="brand-alpha-weak"
                paddingX="12"
                paddingY="4"
                onBackground="neutral-strong"
                textVariant="label-default-s"
                arrow={false}
                href={home.featured.href}
                data-analytics-cta="featured"
              >
                <Row paddingY="2">{home.featured.title}</Row>
              </Badge>
            </RevealFx>
          )}
          <RevealFx revealedByDefault={true} translateY="4" fillWidth horizontal="center" paddingBottom="16">
            <Heading wrap="balance" variant="display-strong-l">
              {home.headline}
            </Heading>
          </RevealFx>
          <RevealFx
            revealedByDefault={true}
            translateY="8"
            delay={100}
            fillWidth
            horizontal="center"
            paddingBottom="32"
          >
            <Text wrap="balance" onBackground="neutral-weak" variant="heading-default-xl">
              {home.subline}
            </Text>
          </RevealFx>
          <RevealFx revealedByDefault={true} paddingTop="12" delay={200} horizontal="center">
            <Row gap="12" wrap horizontal="center">
              {about.calendar.display && (
                <Button
                  id="book-call"
                  data-border="rounded"
                  data-analytics-cta="hero-book-call"
                  href={about.calendar.link}
                  size="m"
                  weight="default"
                  prefixIcon="calendar"
                >
                  Schedule a call
                </Button>
              )}
              <Button
                id="about"
                data-border="rounded"
                data-analytics-cta="hero-about"
                href={about.path}
                variant="secondary"
                size="m"
                weight="default"
                arrowIcon
              >
                <Row gap="8" vertical="center" paddingRight="4">
                  {about.avatar.display && (
                    <Avatar marginRight="8" style={{ marginLeft: "-0.75rem" }} src={person.avatar} size="m" />
                  )}
                  About me
                </Row>
              </Button>
            </Row>
          </RevealFx>
        </Column>
      </Column>
      {routes[ROUTES.BLOG] && (
        <Column
          fillWidth
          gap="24"
          marginBottom="l"
          data-analytics-section="blog"
          data-analytics-section-name="Latest from the blog"
        >
          <Row fillWidth s={{ hide: true }}>
            <Line maxWidth={48} />
          </Row>
          <Row fillWidth gap="24" marginTop="40" s={{ direction: "column" }}>
            <Column flex={1} fillWidth gap="12">
              <Heading as="h2" variant="display-strong-xs" wrap="balance">
                Latest from the blog
              </Heading>
              <SmartLink href={ROUTES.BLOG} suffixIcon="arrowRight" style={{ width: "fit-content" }}>
                <Text variant="label-default-s">All articles</Text>
              </SmartLink>
            </Column>
            <Row flex={3} fillWidth>
              <Posts range={[1, 2]} columns="2" />
            </Row>
          </Row>
          <Row fillWidth horizontal="end" s={{ hide: true }}>
            <Line maxWidth={48} />
          </Row>
        </Column>
      )}
      <Column data-analytics-section="newsletter" data-analytics-section-name="Newsletter" fillWidth>
        <Mailchimp />
      </Column>
    </Column>
  );
}
