"use client";

import { Column, Row, SmartLink, Text } from "@once-ui-system/core";
import React from "react";
import styles from "./about.module.scss";

interface TableOfContentsProps {
  structure: {
    title: string;
    display: boolean;
    items: string[];
  }[];
  about: {
    tableOfContent: {
      display: boolean;
      subItems: boolean;
    };
  };
}

const TableOfContents: React.FC<TableOfContentsProps> = ({ structure, about }) => {
  const scrollTo = (id: string, offset: number) => {
    const element = document.getElementById(id);
    if (element) {
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - offset;
      const prefersReducedMotion =
        typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      window.scrollTo({
        top: offsetPosition,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  };

  if (!about.tableOfContent.display) return null;

  return (
    <Column
      as="nav"
      aria-label="On this page"
      left="0"
      style={{
        top: "50%",
        transform: "translateY(-50%)",
        whiteSpace: "nowrap",
      }}
      position="fixed"
      paddingLeft="24"
      gap="32"
      m={{ hide: true }}
    >
      {structure
        .filter((section) => section.display)
        .map((section) => (
          <Column key={section.title} gap="12">
            <SmartLink
              unstyled
              href={`#${encodeURIComponent(section.title)}`}
              className={styles.hover}
              onClick={(e) => {
                e.preventDefault();
                scrollTo(section.title, 80);
              }}
            >
              <Row vertical="center" gap="8">
                <Row height="1" minWidth="16" background="neutral-strong" aria-hidden />
                <Text>{section.title}</Text>
              </Row>
            </SmartLink>
            {about.tableOfContent.subItems && (
              <>
                {section.items.map((item) => (
                  <SmartLink
                    key={item}
                    unstyled
                    href={`#${encodeURIComponent(item)}`}
                    className={styles.hover}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(item, 80);
                    }}
                  >
                    <Row vertical="center" gap="12" paddingLeft="24">
                      <Row height="1" minWidth="8" background="neutral-strong" aria-hidden />
                      <Text>{item}</Text>
                    </Row>
                  </SmartLink>
                ))}
              </>
            )}
          </Column>
        ))}
    </Column>
  );
};

export default TableOfContents;
