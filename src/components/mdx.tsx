import { MDXRemote, MDXRemoteProps } from "next-mdx-remote/rsc";
import React, { ReactNode } from "react";
import { slugify as transliterate } from "transliteration";

import { MermaidDiagram } from "@/components/blog/MermaidDiagram";
import { isMermaidLanguage } from "@/lib/mermaid";
import {
  Accordion,
  AccordionGroup,
  Button,
  Card,
  Column,
  Feedback,
  Grid,
  Heading,
  HeadingLink,
  Icon,
  InlineCode,
  Line,
  List,
  ListItem,
  Media,
  MediaProps,
  Row,
  SmartLink,
  Table,
  Text,
  TextProps,
} from "@once-ui-system/core";
import { CodeBlock } from "@once-ui-system/core/code";

type CustomLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  children: ReactNode;
};

function isSafeHref(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:" || parsed.protocol === "mailto:";
  } catch {
    return false;
  }
}

function CustomLink({ href, children, ...props }: CustomLinkProps) {
  if (!href || !isSafeHref(href)) {
    return <span>{children}</span>;
  }

  if (href.startsWith("/")) {
    return (
      <SmartLink href={href} {...props}>
        {children}
      </SmartLink>
    );
  }

  if (href.startsWith("#")) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}

function createImage({ alt, src, ...props }: MediaProps & { src: string }) {
  if (!src) {
    console.error("Media requires a valid 'src' property.");
    return null;
  }

  return (
    <Media
      marginTop="8"
      marginBottom="16"
      enlarge
      radius="m"
      border="neutral-alpha-medium"
      sizes="(max-width: 960px) 100vw, 960px"
      alt={alt || "Image"}
      src={src}
      {...props}
    />
  );
}

function slugify(str: string): string {
  const strWithAnd = str.replace(/&/g, " and "); // Replace & with 'and'
  return transliterate(strWithAnd, {
    lowercase: true,
    separator: "-", // Replace spaces with -
  }).replace(/\-\-+/g, "-"); // Replace multiple - with single -
}

function CustomHeading({ as, children, ...props }: Omit<React.ComponentProps<typeof HeadingLink>, "id">) {
  // Never emit a second <h1> inside article bodies; page header owns the sole <h1>
  const resolvedAs = as === "h1" ? "h2" : as;
  const childrenString =
    typeof children === "string"
      ? children
      : Array.isArray(children)
        ? children.map((child) => (typeof child === "string" ? child : String(child))).join("")
        : children != null
          ? String(children)
          : "";
  const slug = slugify(childrenString);
  return (
    <HeadingLink marginTop="24" marginBottom="12" as={resolvedAs} id={slug} {...props}>
      {children}
    </HeadingLink>
  );
}

function MdxHeading1(props: Omit<React.ComponentProps<typeof HeadingLink>, "as" | "id">) {
  return <CustomHeading as="h2" {...props} />;
}
function MdxHeading2(props: Omit<React.ComponentProps<typeof HeadingLink>, "as" | "id">) {
  return <CustomHeading as="h2" {...props} />;
}
function MdxHeading3(props: Omit<React.ComponentProps<typeof HeadingLink>, "as" | "id">) {
  return <CustomHeading as="h3" {...props} />;
}
function MdxHeading4(props: Omit<React.ComponentProps<typeof HeadingLink>, "as" | "id">) {
  return <CustomHeading as="h4" {...props} />;
}
function MdxHeading5(props: Omit<React.ComponentProps<typeof HeadingLink>, "as" | "id">) {
  return <CustomHeading as="h5" {...props} />;
}
function MdxHeading6(props: Omit<React.ComponentProps<typeof HeadingLink>, "as" | "id">) {
  return <CustomHeading as="h6" {...props} />;
}

function createParagraph({ children }: TextProps) {
  const childList = React.Children.toArray(children);
  const containsMedia = childList.some(
    (child) => React.isValidElement(child) && (child.type === createImage || child.type === Media),
  );
  if (containsMedia) {
    return <>{children}</>;
  }

  return (
    <Text
      as="p"
      style={{ lineHeight: "175%" }}
      variant="body-default-m"
      onBackground="neutral-medium"
      marginTop="8"
      marginBottom="12"
    >
      {children}
    </Text>
  );
}

function createInlineCode({ children }: { children: ReactNode }) {
  return <InlineCode>{children}</InlineCode>;
}

function createCodeBlock(props: any) {
  if (props.children && props.children.props) {
    const { className, children } = props.children.props;
    const classNameStr = typeof className === "string" ? className : String(className || "");
    const langMatch = /\blanguage-([^\s]+)/.exec(classNameStr);
    const language = langMatch?.[1] || "text";
    const code = typeof children === "string" ? children : String(children ?? "");

    if (isMermaidLanguage(language)) {
      return <MermaidDiagram chart={code} />;
    }

    const label = language.charAt(0).toUpperCase() + language.slice(1);

    return (
      <CodeBlock
        marginTop="8"
        marginBottom="16"
        codes={[
          {
            code,
            language,
            label,
          },
        ]}
        copyButton={true}
      />
    );
  }

  return <pre {...props} />;
}

function OrderedList({ children }: { children: ReactNode }) {
  return <List as="ol">{children}</List>;
}

function UnorderedList({ children }: { children: ReactNode }) {
  return <List as="ul">{children}</List>;
}

function createListItem({ children }: { children: ReactNode }) {
  return (
    <ListItem marginTop="4" marginBottom="8" style={{ lineHeight: "175%" }}>
      {children}
    </ListItem>
  );
}

function createHR() {
  return (
    <Row fillWidth horizontal="center">
      <Line maxWidth="40" />
    </Row>
  );
}

const components = {
  p: createParagraph as any,
  h1: MdxHeading1 as any,
  h2: MdxHeading2 as any,
  h3: MdxHeading3 as any,
  h4: MdxHeading4 as any,
  h5: MdxHeading5 as any,
  h6: MdxHeading6 as any,
  img: createImage as any,
  a: CustomLink as any,
  code: createInlineCode as any,
  pre: createCodeBlock as any,
  ol: OrderedList as any,
  ul: UnorderedList as any,
  li: createListItem as any,
  hr: createHR as any,
  Heading,
  Text,
  CodeBlock,
  InlineCode,
  Accordion,
  AccordionGroup,
  Table,
  Feedback,
  Button,
  Card,
  Grid,
  Row,
  Column,
  Icon,
  Media,
  SmartLink,
};

type CustomMDXProps = MDXRemoteProps & {
  components?: typeof components;
};

export function CustomMDX(props: CustomMDXProps) {
  return (
    <MDXRemote options={{ blockJS: true }} {...props} components={{ ...components, ...(props.components || {}) }} />
  );
}
