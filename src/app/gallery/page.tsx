import GalleryView from "@/components/gallery/GalleryView";
import { API_ENDPOINTS, ROUTES } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";
import { about, baseURL, gallery, person, routes, sameAs } from "@/resources";
import { Column, Heading, Schema } from "@once-ui-system/core";
import { notFound } from "next/navigation";

export async function generateMetadata() {
  if (!routes[ROUTES.GALLERY]) {
    notFound();
  }

  return buildPageMetadata({
    title: gallery.title,
    description: gallery.description,
    image: `${API_ENDPOINTS.OG_GENERATE}?title=${encodeURIComponent(gallery.title)}`,
    path: gallery.path,
  });
}

export default function Gallery() {
  if (!routes[ROUTES.GALLERY]) {
    notFound();
  }

  return (
    <Column maxWidth="l" gap="l" paddingTop="24">
      <Schema
        as="webPage"
        baseURL={baseURL}
        title={gallery.title}
        description={gallery.description}
        path={gallery.path}
        sameAs={Object.values(sameAs).filter(Boolean)}
        image={`${API_ENDPOINTS.OG_GENERATE}?title=${encodeURIComponent(gallery.title)}`}
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <Heading variant="heading-strong-xl" align="center">
        Photo Gallery
      </Heading>
      <GalleryView />
    </Column>
  );
}
