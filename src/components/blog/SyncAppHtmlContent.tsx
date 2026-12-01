import { MermaidDiagram } from "@/components/blog/MermaidDiagram";
import { SYNCAPP_ALLOWED_HTML_TAGS } from "@/lib/constants";
import { getPlainText, isAllowedNextImageSrc, isImageOnlyParagraph, isMermaidLanguage, isSafeUrl, sanitizeRemainingAttribs, slugify } from "@/utils/utils";
import { HeadingLink, InlineCode, List, ListItem, Media, SmartLink, Text } from "@once-ui-system/core";
import { CodeBlock } from "@once-ui-system/core/code";
import parse, { DOMNode, domToReact, Element, HTMLReactParserOptions } from "html-react-parser";
import { ReactNode } from "react";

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

function createHtmlParserOptions(): HTMLReactParserOptions {
  const options: HTMLReactParserOptions = {
    replace(domNode) {
      if (!(domNode instanceof Element)) return;

      const tagName = domNode.name.toLowerCase();
      if (!SYNCAPP_ALLOWED_HTML_TAGS.has(tagName)) {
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
        return <CodeBlock marginTop="8" marginBottom="16" codes={[{ code: plainCode, language: "text", label: "Text" }]} copyButton />;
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
            <Text as="p" style={{ lineHeight: "175%" }} variant="body-default-m" onBackground="neutral-medium" marginTop="8" marginBottom="12">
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
          return <Media marginTop="8" marginBottom="16" enlarge radius="m" border="neutral-alpha-medium" sizes="(max-width: 960px) 100vw, 960px" alt={alt} src={src} />;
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
