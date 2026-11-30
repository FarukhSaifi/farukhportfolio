import { MermaidDiagram } from "@/components/blog/MermaidDiagram";
import { NEXT_IMAGE_REMOTE_PATTERNS } from "@/lib/constants/remote-image-hosts.mjs";
import { isMermaidLanguage } from "@/lib/mermaid";
import { HeadingLink, InlineCode, List, ListItem, Media, SmartLink, Text } from "@once-ui-system/core";
import { CodeBlock } from "@once-ui-system/core/code";
import parse, { DOMNode, domToReact, Element, HTMLReactParserOptions } from "html-react-parser";
import { ReactNode } from "react";
import { slugify as transliterate } from "transliteration";

const ALLOWED_HTML_TAGS = new Set([
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "br",
  "hr",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "del",
  "mark",
  "small",
  "sub",
  "sup",
  "blockquote",
  "pre",
  "code",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "div",
  "span",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "figure",
  "figcaption",
  "details",
  "summary",
]);

function slugify(str: string): string {
  const strWithAnd = str.replace(/&/g, " and ");
  return transliterate(strWithAnd, {
    lowercase: true,
    separator: "-",
  }).replace(/\-\-+/g, "-");
}

function getPlainText(nodes: DOMNode[]): string {
  return nodes
    .map((node) => {
      if ("data" in node && typeof node.data === "string") return node.data;
      if (node instanceof Element) {
        if (node.name === "br") return "\n";
        return getPlainText(node.children as DOMNode[]);
      }
      return "";
    })
    .join("");
}

function isSafeUrl(url: string | undefined, allowRelative = true): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (allowRelative && (trimmed.startsWith("/") || trimmed.startsWith("#"))) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:" || parsed.protocol === "mailto:";
  } catch {
    return false;
  }
}

function isAllowedNextImageSrc(src: string): boolean {
  if (src.startsWith("/")) return true;
  try {
    const hostname = new URL(src).hostname.toLowerCase();
    return NEXT_IMAGE_REMOTE_PATTERNS.some((pattern) => {
      const host = pattern.hostname.toLowerCase();
      if (host.startsWith("*.")) {
        return hostname.endsWith(host.slice(1));
      }
      return hostname === host;
    });
  } catch {
    return false;
  }
}

function createHtmlLink({ href, children }: { href?: string; children: ReactNode }) {
  if (!href || !isSafeUrl(href, true)) return <>{children}</>;

  if (href.startsWith("/")) {
    return <SmartLink href={href}>{children}</SmartLink>;
  }

  if (href.startsWith("#")) {
    return <a href={href}>{children}</a>;
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

function sanitizeRemainingAttribs(domNode: Element): void {
  const cleanAttribs: Record<string, string> = {};
  if (domNode.attribs?.colspan && /^\d+$/.test(domNode.attribs.colspan)) {
    cleanAttribs.colspan = domNode.attribs.colspan;
  }
  if (domNode.attribs?.rowspan && /^\d+$/.test(domNode.attribs.rowspan)) {
    cleanAttribs.rowspan = domNode.attribs.rowspan;
  }
  domNode.attribs = cleanAttribs;
}

function isImageOnlyParagraph(childNodes: DOMNode[]): boolean {
  const meaningful = childNodes.filter((node) => {
    if (node instanceof Element) return true;
    return "data" in node && typeof node.data === "string" && node.data.trim().length > 0;
  });
  return meaningful.length === 1 && meaningful[0] instanceof Element && meaningful[0].name === "img";
}

function createHtmlParserOptions(): HTMLReactParserOptions {
  const options: HTMLReactParserOptions = {
    replace(domNode) {
      if (!(domNode instanceof Element)) return;

      const tagName = domNode.name.toLowerCase();
      if (!ALLOWED_HTML_TAGS.has(tagName)) {
        return <></>;
      }

      const childNodes = domNode.children as DOMNode[];

      // Dev.to / some processors emit `<div class="mermaid">graph TD...</div>`
      if (tagName === "div") {
        const divClass = domNode.attribs?.class || "";
        if (/\bmermaid\b/i.test(divClass)) {
          return <MermaidDiagram chart={getPlainText(childNodes)} />;
        }
      }

      if (tagName === "pre") {
        const preClass = domNode.attribs?.class || "";
        const codeEl = childNodes.find((node): node is Element => node instanceof Element && node.name === "code");
        if (codeEl) {
          const className = codeEl.attribs?.class || "";
          const langMatch = /\blanguage-([^\s]+)/.exec(className);
          const language = langMatch?.[1] || "text";
          const code = getPlainText(codeEl.children as DOMNode[]);

          if (isMermaidLanguage(language) || /\bmermaid\b/i.test(preClass)) {
            return <MermaidDiagram chart={code} />;
          }

          const label = language.charAt(0).toUpperCase() + language.slice(1);
          return <CodeBlock marginTop="8" marginBottom="16" codes={[{ code, language, label }]} copyButton />;
        }

        if (/\bmermaid\b/i.test(preClass)) {
          return <MermaidDiagram chart={getPlainText(childNodes)} />;
        }

        const plainCode = getPlainText(childNodes);
        return (
          <CodeBlock
            marginTop="8"
            marginBottom="16"
            codes={[{ code: plainCode, language: "text", label: "Text" }]}
            copyButton
          />
        );
      }

      const children = domToReact(childNodes, options);

      switch (tagName) {
        case "h1":
        case "h2":
        case "h3":
        case "h4":
        case "h5":
        case "h6": {
          const headingText = getPlainText(childNodes);
          const headingTag = tagName === "h1" ? "h2" : tagName;
          return (
            <HeadingLink marginTop="24" marginBottom="12" as={headingTag} id={slugify(headingText)}>
              {children}
            </HeadingLink>
          );
        }
        case "p": {
          if (isImageOnlyParagraph(childNodes)) {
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
        case "code":
          if (domNode.parent instanceof Element && domNode.parent.name === "pre") return;
          return <InlineCode>{children}</InlineCode>;
        case "ul":
          return <List as="ul">{children}</List>;
        case "ol":
          return <List as="ol">{children}</List>;
        case "li":
          return (
            <ListItem marginTop="4" marginBottom="8" style={{ lineHeight: "175%" }}>
              {children}
            </ListItem>
          );
        case "a":
          return createHtmlLink({ href: domNode.attribs?.href, children });
        case "img": {
          const src = domNode.attribs?.src;
          if (!src || !isSafeUrl(src, true) || src.startsWith("#")) return null;
          const alt = domNode.attribs?.alt || "Image";
          if (!isAllowedNextImageSrc(src)) {
            return (
              <img
                src={src}
                alt={alt}
                loading="lazy"
                style={{
                  width: "100%",
                  height: "auto",
                  borderRadius: "var(--radius-m)",
                  marginTop: "8px",
                  marginBottom: "16px",
                }}
              />
            );
          }
          return (
            <Media
              marginTop="8"
              marginBottom="16"
              enlarge
              radius="m"
              border="neutral-alpha-medium"
              sizes="(max-width: 960px) 100vw, 960px"
              alt={alt}
              src={src}
            />
          );
        }
        case "blockquote":
          return (
            <blockquote
              style={{
                borderLeft: "2px solid var(--brand-alpha-medium)",
                paddingLeft: "1rem",
                margin: "1rem 0",
                opacity: 0.9,
              }}
            >
              {children}
            </blockquote>
          );
        default:
          sanitizeRemainingAttribs(domNode);
          return;
      }
    },
  };

  return options;
}

export function SyncAppHtmlContent({ html }: { html: string }) {
  return <>{parse(html, createHtmlParserOptions())}</>;
}
