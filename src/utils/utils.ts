import { type DOMNode, Element } from "html-react-parser";
import { slugify as transliterate } from "transliteration";
import {
  BLOG_CONFIG,
  ERROR_MESSAGES,
  HTML_BLOCK_TAG_PATTERN,
  MERMAID_CONFIG,
  MERMAID_LANGUAGE,
  SVG_SANITIZE_CONFIG,
  SYNCAPP_HTML_CONFIG,
} from "@/lib/constants";
import { NEXT_IMAGE_REMOTE_PATTERNS } from "@/lib/constants/remote-image-hosts.mjs";
import type { BlogPostSummary, SyncAppPost } from "@/lib/interfaces";

const { SUMMARY_MAX_LENGTH, PUBLISHED_STATUS } = BLOG_CONFIG;
const { COLOR_SCHEME, THEME_DOM_ATTRIBUTE } = MERMAID_CONFIG;
const { SLUG } = SYNCAPP_HTML_CONFIG;

// --- blog content format ---

/** True when content appears to be HTML from SyncApp (not Markdown or MDX). */
export function isHtmlBlogContent(content: string): boolean {
  const trimmed = content.trim();
  if (!trimmed.startsWith("<")) return false;
  if (BLOG_CONFIG.HTML_AUTOLINK_PATTERN.test(trimmed)) return false;
  return HTML_BLOCK_TAG_PATTERN.test(trimmed);
}

// --- mermaid ---

/** True when a fenced code block language should render as a Mermaid diagram. */
export function isMermaidLanguage(language: string): boolean {
  return language.trim().toLowerCase() === MERMAID_LANGUAGE;
}

function quoteLabelText(text: string): string {
  return `"${text.replace(MERMAID_CONFIG.QUOTE_PATTERN, MERMAID_CONFIG.QUOTE_ESCAPE)}"`;
}

function needsQuotedLabel(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return false;
  }
  return MERMAID_CONFIG.LABEL_RESERVED_CHARS.test(trimmed);
}

/**
 * Normalize Mermaid source for Mermaid 10+ parsers used by Dev.to / SyncApp HTML.
 * - Quotes multi-word subgraph titles
 * - Quotes node labels that contain shape delimiters like `()` inside `[]`
 */
export function normalizeMermaidChart(definition: string): string {
  let next = definition.replace(
    MERMAID_CONFIG.SUBGRAPH_LINE_PATTERN,
    (_match, prefix: string, rest: string) => {
      const title = rest.trim();
      if (!title || MERMAID_CONFIG.SUBGRAPH_PLAIN_TITLE_PATTERN.test(title))
        return `${prefix}${title}`;
      // Keep explicit id [Title] forms untouched.
      if (MERMAID_CONFIG.SUBGRAPH_EXPLICIT_ID_PATTERN.test(title)) return `${prefix}${title}`;
      return `${prefix}${quoteLabelText(title)}`;
    },
  );

  // Square / round / diamond nodes: quote labels that embed reserved shape chars.
  next = next.replace(MERMAID_CONFIG.SQUARE_NODE_PATTERN, (match, id: string, text: string) =>
    needsQuotedLabel(text) ? `${id}[${quoteLabelText(text)}]` : match,
  );
  next = next.replace(MERMAID_CONFIG.ROUND_NODE_PATTERN, (match, id: string, text: string) =>
    needsQuotedLabel(text) ? `${id}(${quoteLabelText(text)})` : match,
  );
  next = next.replace(MERMAID_CONFIG.DIAMOND_NODE_PATTERN, (match, id: string, text: string) =>
    needsQuotedLabel(text) ? `${id}{${quoteLabelText(text)}}` : match,
  );

  return next;
}

/** Trim blank lines and whitespace around a Mermaid chart source. */
export function toChartString(chart: string): string {
  return chart.replace(MERMAID_CONFIG.EDGE_NEWLINES_PATTERN, "").trim();
}

/** Dark/light scheme from the DOM `data-theme` attribute, falling back to the theme name. */
export function resolveColorScheme(theme: string | undefined): "dark" | "light" {
  if (typeof document !== "undefined") {
    const fromDom = document.documentElement.getAttribute(THEME_DOM_ATTRIBUTE);
    if (fromDom === COLOR_SCHEME.DARK || fromDom === COLOR_SCHEME.LIGHT) return fromDom;
  }
  return theme === COLOR_SCHEME.DARK ? COLOR_SCHEME.DARK : COLOR_SCHEME.LIGHT;
}

/**
 * Light sanitize only. Mermaid `securityLevel: "strict"` already sanitizes labels;
 * DOMParser as `image/svg+xml` often drops valid Mermaid SVG (HTML-ish markup /
 * foreignObject), which previously left an empty string and stuck "Loading…".
 */
export function sanitizeSvg(rawSvg: string): string {
  if (!rawSvg.trim()) return "";
  if (typeof DOMParser === "undefined") return rawSvg;

  const doc = new DOMParser().parseFromString(rawSvg, SVG_SANITIZE_CONFIG.DOM_PARSE_MIME_TYPE);
  const svgEl = doc.querySelector(SVG_SANITIZE_CONFIG.ROOT_TAG);
  if (!svgEl) {
    // Fail closed when HTML parsing cannot find a root <svg> element.
    return "";
  }

  svgEl.querySelectorAll(SVG_SANITIZE_CONFIG.SCRIPT_TAG).forEach((el) => {
    el.remove();
  });
  svgEl.querySelectorAll("*").forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (
        name.startsWith(SVG_SANITIZE_CONFIG.EVENT_ATTRIBUTE_PREFIX) ||
        val.startsWith(SVG_SANITIZE_CONFIG.JAVASCRIPT_PROTOCOL)
      ) {
        el.removeAttribute(attr.name);
      }
    }
  });
  return svgEl.outerHTML;
}

// --- SyncApp HTML rendering ---

export function slugify(str: string): string {
  const strWithAnd = str.replace(SLUG.AMPERSAND_PATTERN, SLUG.AMPERSAND_REPLACEMENT);
  return transliterate(strWithAnd, {
    lowercase: true,
    separator: SLUG.SEPARATOR,
  }).replace(SLUG.DUPLICATE_SEPARATOR_PATTERN, SLUG.SEPARATOR);
}

export function getPlainText(nodes: DOMNode[]): string {
  return nodes
    .map((node) => {
      if ("data" in node && typeof node.data === "string") return node.data;
      if (node instanceof Element) {
        if (node.name === SYNCAPP_HTML_CONFIG.LINE_BREAK_TAG) return "\n";
        return getPlainText(node.children as DOMNode[]);
      }
      return "";
    })
    .join("");
}

export function isSafeUrl(url: string | undefined, allowRelative = true): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (
    allowRelative &&
    SYNCAPP_HTML_CONFIG.RELATIVE_URL_PREFIXES.some((prefix) => trimmed.startsWith(prefix))
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return SYNCAPP_HTML_CONFIG.SAFE_URL_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

export function isAllowedNextImageSrc(src: string): boolean {
  if (src.startsWith("/")) return true;
  try {
    const hostname = new URL(src).hostname.toLowerCase();
    return NEXT_IMAGE_REMOTE_PATTERNS.some((pattern) => {
      const host = pattern.hostname.toLowerCase();
      if (host.startsWith(SYNCAPP_HTML_CONFIG.NEXT_IMAGE_WILDCARD_PREFIX)) {
        return hostname.endsWith(host.slice(1));
      }
      return hostname === host;
    });
  } catch {
    return false;
  }
}

export function sanitizeRemainingAttribs(domNode: Element): void {
  const cleanAttribs: Record<string, string> = {};
  for (const attr of SYNCAPP_HTML_CONFIG.TABLE_SPAN_ATTRIBUTES) {
    const value = domNode.attribs?.[attr];
    if (value && SYNCAPP_HTML_CONFIG.DIGITS_PATTERN.test(value)) {
      cleanAttribs[attr] = value;
    }
  }
  domNode.attribs = cleanAttribs;
}

export function isImageOnlyParagraph(childNodes: DOMNode[]): boolean {
  const meaningful = childNodes.filter((node) => {
    if (node instanceof Element) return true;
    return "data" in node && typeof node.data === "string" && node.data.trim().length > 0;
  });
  return (
    meaningful.length === 1 &&
    meaningful[0] instanceof Element &&
    meaningful[0].name === SYNCAPP_HTML_CONFIG.IMAGE_TAG
  );
}

// --- MDX frontmatter normalization ---

export function normalizePublishedAt(value: unknown): string {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "" : value.toISOString().split("T")[0];
  }
  return typeof value === "string" ? value.trim() : "";
}

export function normalizeTag(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) {
    const first = value.find(
      (item): item is string => typeof item === "string" && item.trim().length > 0,
    );
    return first ? first.trim() : "";
  }
  return "";
}

// --- SyncApp blog posts ---

export function extractSummary(content: string): string {
  const plain = content
    .replace(BLOG_CONFIG.FENCED_CODE_PATTERN, " ")
    .replace(BLOG_CONFIG.MARKDOWN_SYNTAX_PATTERN, "")
    .replace(BLOG_CONFIG.WHITESPACE_PATTERN, " ")
    .trim();

  if (plain.length <= SUMMARY_MAX_LENGTH) return plain;
  return `${plain.slice(0, SUMMARY_MAX_LENGTH - BLOG_CONFIG.ELLIPSIS.length)}${BLOG_CONFIG.ELLIPSIS}`;
}

export function publishedDateOf(post: SyncAppPost): string {
  const publishedRaw = post.createdAt || post.created_at;
  const publishedAt =
    publishedRaw instanceof Date ? publishedRaw : publishedRaw ? new Date(publishedRaw) : null;
  return publishedAt && !Number.isNaN(publishedAt.getTime())
    ? publishedAt.toISOString().split("T")[0]
    : "";
}

export function toSummary(post: SyncAppPost): BlogPostSummary {
  const content = post.content_markdown || "";
  return {
    slug: post.slug,
    source: BLOG_CONFIG.SOURCE_SYNCAPP,
    metadata: {
      title: post.title,
      publishedAt: publishedDateOf(post),
      summary: post.meta_description?.trim() || extractSummary(content),
      image: post.cover_image || "",
      images: post.cover_image ? [post.cover_image] : [],
      tag: post.tags?.[0] || "",
      team: [],
    },
  };
}

export function isPublishedPost(post: SyncAppPost): boolean {
  if (post.is_published_anywhere) return true;
  if (!post.status) return false;
  return post.status.toLowerCase() === PUBLISHED_STATUS;
}

export function syncAppFailed(scope: string, status: number): Error {
  return new Error(ERROR_MESSAGES.SYNCAPP.REQUEST_FAILED(scope, status));
}

export function mergePosts(
  syncAppPosts: BlogPostSummary[],
  localPosts: BlogPostSummary[],
): BlogPostSummary[] {
  const syncAppSlugs = new Set(syncAppPosts.map((post) => post.slug));
  const localOnly = localPosts.filter((post) => !syncAppSlugs.has(post.slug));

  return [...syncAppPosts, ...localOnly].sort(
    (a, b) =>
      new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime(),
  );
}
