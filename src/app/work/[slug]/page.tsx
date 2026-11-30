import { CustomMDX, Mailchimp, ScrollToHash } from "@/components";
import { HireConsultCta } from "@/components/HireConsultCta";
import { Projects } from "@/components/work/Projects";
import { API_ENDPOINTS, MDX_CONTENT_PATHS, ROUTES } from "@/lib/constants";
import { getPosts } from "@/lib/mdx";
import { buildPageMetadata } from "@/lib/seo";
import { about, baseURL, person, sameAs, work } from "@/resources";
import { formatDate } from "@/utils/formatDate";
import { AvatarGroup, Column, Heading, Line, Media, Row, Schema, SmartLink, Text } from "@once-ui-system/core";
import { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const posts = getPosts(MDX_CONTENT_PATHS.WORK);
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string | string[] }>;
}): Promise<Metadata> {
  const routeParams = await params;
  const slugPath = Array.isArray(routeParams.slug) ? routeParams.slug.join("/") : routeParams.slug || "";

  const posts = getPosts(MDX_CONTENT_PATHS.WORK);
  const post = posts.find((p) => p.slug === slugPath);

  if (!post) notFound();

  const coverImage =
    post.metadata.image ||
    post.metadata.images?.[0] ||
    `${API_ENDPOINTS.OG_GENERATE}?title=${encodeURIComponent(post.metadata.title)}`;

  return buildPageMetadata({
    title: post.metadata.title,
    description: post.metadata.summary,
    image: coverImage,
    path: `${work.path}/${post.slug}`,
  });
}

export default async function Project({ params }: { params: Promise<{ slug: string | string[] }> }) {
  const routeParams = await params;
  const slugPath = Array.isArray(routeParams.slug) ? routeParams.slug.join("/") : routeParams.slug || "";

  const post = getPosts(MDX_CONTENT_PATHS.WORK).find((p) => p.slug === slugPath);

  if (!post) {
    notFound();
  }

  const coverImage =
    post.metadata.image ||
    post.metadata.images?.[0] ||
    `${API_ENDPOINTS.OG_GENERATE}?title=${encodeURIComponent(post.metadata.title)}`;

  const avatars =
    post.metadata.team?.map((member) => ({
      src: member.avatar,
    })) || [];

  return (
    <Column as="section" maxWidth="m" horizontal="center" gap="l">
      <Schema
        as="creativeWork"
        baseURL={baseURL}
        path={`${work.path}/${post.slug}`}
        title={post.metadata.title}
        description={post.metadata.summary}
        datePublished={post.metadata.publishedAt}
        dateModified={post.metadata.publishedAt}
        sameAs={Object.values(sameAs).filter(Boolean)}
        image={coverImage}
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <Column maxWidth="s" gap="16" horizontal="center" align="center">
        <SmartLink href={ROUTES.WORK} aria-label="Back to all projects">
          <Text variant="label-strong-m">Projects</Text>
        </SmartLink>
        <Text variant="body-default-xs" onBackground="neutral-weak" marginBottom="12">
          {post.metadata.publishedAt && formatDate(post.metadata.publishedAt)}
        </Text>
        <Heading variant="display-strong-m">{post.metadata.title}</Heading>
      </Column>
      <Row marginBottom="32" horizontal="center">
        <Row gap="16" vertical="center">
          {post.metadata.team && <AvatarGroup reverse avatars={avatars} size="s" />}
          <Text variant="label-default-m" onBackground="brand-weak">
            {post.metadata.team?.map((member, idx) => (
              <span key={member.name}>
                {idx > 0 && (
                  <Text as="span" onBackground="neutral-weak">
                    ,{" "}
                  </Text>
                )}
                <SmartLink href={member.linkedIn} aria-label={`Visit ${member.name}'s LinkedIn profile`}>
                  {member.name}
                </SmartLink>
              </span>
            ))}
          </Text>
        </Row>
      </Row>
      {post.metadata.images.length > 0 && (
        <Media
          priority
          aspectRatio="16 / 9"
          radius="m"
          alt={post.metadata.title}
          src={post.metadata.images[0]}
          sizes="(max-width: 960px) 100vw, 960px"
        />
      )}
      <Row fillWidth horizontal="center">
        <Column as="article" maxWidth="xs">
          <CustomMDX source={post.content} />
        </Column>
      </Row>
      <HireConsultCta />
      <Mailchimp marginTop="16" marginBottom="16" />
      <Column fillWidth gap="40" horizontal="center" marginTop="24">
        <Line maxWidth="40" />
        <Heading as="h2" variant="heading-strong-xl" marginBottom="24">
          Related projects
        </Heading>
        <Projects exclude={[post.slug]} range={[1, 2]} />
      </Column>
      <ScrollToHash />
    </Column>
  );
}
