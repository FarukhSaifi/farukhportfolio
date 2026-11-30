const HTML_BLOCK_TAG_PATTERN =
  /^(?:<!doctype\b|<!--[\s\S]*?-->\s*<|<(?:h[1-6]|p|div|section|article|header|main|ul|ol|blockquote|pre|table|figure|hr)\b[^>]*>)/i;

/** True when content appears to be HTML from SyncApp (not Markdown or MDX). */
export function isHtmlBlogContent(content: string): boolean {
  const trimmed = content.trim();
  if (!trimmed.startsWith("<")) return false;
  if (/^<(?:https?:\/\/|mailto:)/i.test(trimmed)) return false;
  return HTML_BLOCK_TAG_PATTERN.test(trimmed);
}
