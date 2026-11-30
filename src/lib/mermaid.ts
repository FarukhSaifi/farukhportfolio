import { MERMAID_CONFIG, MERMAID_LANGUAGE } from "@/lib/constants/blog";

/** True when a fenced code block language should render as a Mermaid diagram. */
export function isMermaidLanguage(language: string): boolean {
  return language.trim().toLowerCase() === MERMAID_LANGUAGE;
}

function quoteLabelText(text: string): string {
  return `"${text.replace(/"/g, "#quot;")}"`;
}

function needsQuotedLabel(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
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
  let next = definition.replace(/^(\s*subgraph\s+)(?!["'])([^\n]+)$/gm, (_match, prefix: string, rest: string) => {
    const title = rest.trim();
    if (!title || /^[\w.-]+$/.test(title)) return `${prefix}${title}`;
    // Keep explicit id [Title] forms untouched.
    if (/^\S+\s*\[/.test(title)) return `${prefix}${title}`;
    return `${prefix}${quoteLabelText(title)}`;
  });

  // Square / round / diamond nodes: quote labels that embed reserved shape chars.
  next = next.replace(/\b([A-Za-z][\w-]*)\[(?!")([^\]\n]*)\]/g, (match, id: string, text: string) =>
    needsQuotedLabel(text) ? `${id}[${quoteLabelText(text)}]` : match,
  );
  next = next.replace(/\b([A-Za-z][\w-]*)\((?!")([^)\n]*)\)/g, (match, id: string, text: string) =>
    needsQuotedLabel(text) ? `${id}(${quoteLabelText(text)})` : match,
  );
  next = next.replace(/\b([A-Za-z][\w-]*)\{(?!")([^}\n]*)\}/g, (match, id: string, text: string) =>
    needsQuotedLabel(text) ? `${id}{${quoteLabelText(text)}}` : match,
  );

  return next;
}
