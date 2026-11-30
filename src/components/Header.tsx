"use client";

import { usePathname } from "next/navigation";

import { Fade, Line, Row, ToggleButton } from "@once-ui-system/core";

import { ROUTES } from "@/lib/constants";
import { about, blog, display, gallery, person, routes, work } from "@/resources";
import styles from "./Header.module.scss";
import { ThemeToggle } from "./ThemeToggle";

export const Header = () => {
  const pathname = usePathname() ?? "";

  return (
    <>
      {/* Desktop only — subtle top fade behind sticky header */}
      <Fade s={{ hide: true }} fillWidth position="fixed" height="80" zIndex={9} />
      <Row
        fitHeight
        className={styles.position}
        position="sticky"
        as="header"
        zIndex={9}
        fillWidth
        padding="8"
        horizontal="center"
        themeBorder="rounded"
        data-analytics-nav="primary"
        s={{
          position: "fixed",
        }}
      >
        <Row paddingLeft="12" fillWidth vertical="center" textVariant="body-default-s" s={{ hide: true }}>
          {display.location && <Row s={{ hide: true }}>{person.location}</Row>}
        </Row>
        <Row fillWidth horizontal="center">
          <Row
            as="nav"
            aria-label="Primary navigation"
            className={styles.navPill}
            background="page"
            radius="m-4"
            shadow="l"
            padding="4"
            horizontal="center"
            zIndex={1}
          >
            <Row
              className={styles.navItems}
              gap="4"
              vertical="center"
              textVariant="body-default-s"
              suppressHydrationWarning
            >
              {routes[ROUTES.HOME] && (
                <>
                  <Row s={{ hide: true }}>
                    <ToggleButton
                      prefixIcon="home"
                      href={ROUTES.HOME}
                      selected={pathname === ROUTES.HOME}
                      aria-current={pathname === ROUTES.HOME ? "page" : undefined}
                      aria-label="Home"
                    />
                  </Row>
                  <Row hide s={{ hide: false }}>
                    <ToggleButton
                      prefixIcon="home"
                      href={ROUTES.HOME}
                      selected={pathname === ROUTES.HOME}
                      aria-current={pathname === ROUTES.HOME ? "page" : undefined}
                      aria-label="Home"
                      size="l"
                    />
                  </Row>
                </>
              )}
              <Line className={styles.navDivider} background="neutral-alpha-medium" vert maxHeight="24" />
              {routes[ROUTES.ABOUT] && (
                <>
                  <Row s={{ hide: true }}>
                    <ToggleButton
                      prefixIcon="person"
                      href={ROUTES.ABOUT}
                      label={about.label}
                      selected={pathname === ROUTES.ABOUT}
                      aria-current={pathname === ROUTES.ABOUT ? "page" : undefined}
                      aria-label="About"
                    />
                  </Row>
                  <Row hide s={{ hide: false }}>
                    <ToggleButton
                      prefixIcon="person"
                      href={ROUTES.ABOUT}
                      selected={pathname === ROUTES.ABOUT}
                      aria-current={pathname === ROUTES.ABOUT ? "page" : undefined}
                      aria-label="About"
                      size="l"
                    />
                  </Row>
                </>
              )}
              {routes[ROUTES.WORK] && (
                <>
                  <Row s={{ hide: true }}>
                    <ToggleButton
                      prefixIcon="grid"
                      href={ROUTES.WORK}
                      label={work.label}
                      selected={pathname.startsWith(ROUTES.WORK)}
                      aria-current={pathname.startsWith(ROUTES.WORK) ? "page" : undefined}
                      aria-label="Work"
                    />
                  </Row>
                  <Row hide s={{ hide: false }}>
                    <ToggleButton
                      prefixIcon="grid"
                      href={ROUTES.WORK}
                      selected={pathname.startsWith(ROUTES.WORK)}
                      aria-current={pathname.startsWith(ROUTES.WORK) ? "page" : undefined}
                      aria-label="Work"
                      size="l"
                    />
                  </Row>
                </>
              )}
              {routes[ROUTES.BLOG] && (
                <>
                  <Row s={{ hide: true }}>
                    <ToggleButton
                      prefixIcon="book"
                      href={ROUTES.BLOG}
                      label={blog.label}
                      selected={pathname.startsWith(ROUTES.BLOG)}
                      aria-current={pathname.startsWith(ROUTES.BLOG) ? "page" : undefined}
                      aria-label="Blog"
                    />
                  </Row>
                  <Row hide s={{ hide: false }}>
                    <ToggleButton
                      prefixIcon="book"
                      href={ROUTES.BLOG}
                      selected={pathname.startsWith(ROUTES.BLOG)}
                      aria-current={pathname.startsWith(ROUTES.BLOG) ? "page" : undefined}
                      aria-label="Blog"
                      size="l"
                    />
                  </Row>
                </>
              )}
              {routes[ROUTES.GALLERY] && (
                <>
                  <Row s={{ hide: true }}>
                    <ToggleButton
                      prefixIcon="gallery"
                      href={ROUTES.GALLERY}
                      label={gallery.label}
                      selected={pathname.startsWith(ROUTES.GALLERY)}
                      aria-current={pathname.startsWith(ROUTES.GALLERY) ? "page" : undefined}
                      aria-label="Gallery"
                    />
                  </Row>
                  <Row hide s={{ hide: false }}>
                    <ToggleButton
                      prefixIcon="gallery"
                      href={ROUTES.GALLERY}
                      selected={pathname.startsWith(ROUTES.GALLERY)}
                      aria-current={pathname.startsWith(ROUTES.GALLERY) ? "page" : undefined}
                      aria-label="Gallery"
                      size="l"
                    />
                  </Row>
                </>
              )}
              {display.themeSwitcher && (
                <Row hide s={{ hide: false }} vertical="center" gap="4">
                  <Line background="neutral-alpha-medium" vert maxHeight="24" />
                  <ThemeToggle />
                </Row>
              )}
            </Row>
          </Row>
        </Row>
        <Row fillWidth horizontal="end" vertical="center" s={{ hide: true }}>
          <Row paddingRight="12" horizontal="end" vertical="center" textVariant="body-default-s" gap="20">
            {display.themeSwitcher && <ThemeToggle />}
          </Row>
        </Row>
      </Row>
    </>
  );
};
