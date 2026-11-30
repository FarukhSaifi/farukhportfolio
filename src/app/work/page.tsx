import { Projects } from "@/components/work/Projects";
import { API_ENDPOINTS } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";
import { about, baseURL, person, sameAs, work } from "@/resources";
import { Column, Heading, Schema } from "@once-ui-system/core";

export async function generateMetadata() {
  return buildPageMetadata({
    title: work.title,
    description: work.description,
    image: `${API_ENDPOINTS.OG_GENERATE}?title=${encodeURIComponent(work.title)}`,
    path: work.path,
  });
}

export default function Work() {
  return (
    <Column
      maxWidth="xl"
      paddingTop="24"
      data-analytics-section="projects"
      data-analytics-section-name="Projects"
    >
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={work.path}
        title={work.title}
        description={work.description}
        sameAs={Object.values(sameAs).filter(Boolean)}
        image={`${API_ENDPOINTS.OG_GENERATE}?title=${encodeURIComponent(work.title)}`}
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <Heading marginBottom="l" variant="heading-strong-xl" align="center">
        Selected Projects
      </Heading>
      <Projects />
    </Column>
  );
}
