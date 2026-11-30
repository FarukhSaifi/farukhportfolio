"use client";

import { MERMAID_CONFIG, MERMAID_MESSAGES } from "@/lib/constants/blog";
import { normalizeMermaidChart } from "@/lib/mermaid";
import { enqueueMermaidRender } from "@/lib/mermaid-render-queue";
import { Column, Text, useTheme } from "@once-ui-system/core";
import { useEffect, useId, useRef, useState } from "react";

type MermaidDiagramProps = {
  chart: string;
};

function resolveColorScheme(theme: string | undefined): "dark" | "light" {
  if (typeof document !== "undefined") {
    const fromDom = document.documentElement.getAttribute("data-theme");
    if (fromDom === "dark" || fromDom === "light") return fromDom;
  }
  return theme === "dark" ? "dark" : "light";
}

/**
 * Light sanitize only. Mermaid `securityLevel: "strict"` already sanitizes labels;
 * DOMParser as `image/svg+xml` often drops valid Mermaid SVG (HTML-ish markup /
 * foreignObject), which previously left an empty string and stuck "Loading…".
 */
function sanitizeSvg(rawSvg: string): string {
  if (!rawSvg.trim()) return "";
  if (typeof DOMParser === "undefined") return rawSvg;

  const doc = new DOMParser().parseFromString(rawSvg, "text/html");
  const svgEl = doc.querySelector("svg");
  if (!svgEl) {
    // Fall back to raw Mermaid SVG when HTML parse cannot find a root <svg>.
    return rawSvg.includes("<svg") ? rawSvg : "";
  }

  svgEl.querySelectorAll("script").forEach((el) => {
    el.remove();
  });
  svgEl.querySelectorAll("*").forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (name.startsWith("on") || val.startsWith("javascript:")) {
        el.removeAttribute(attr.name);
      }
    }
  });
  return svgEl.outerHTML;
}

function toChartString(chart: string): string {
  return chart.replace(/^\n+|\n+$/g, "").trim();
}

export function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const reactId = useId().replace(/:/g, "");
  const renderSeq = useRef(0);
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const definition = normalizeMermaidChart(toChartString(chart));
    if (!definition) {
      setSvg("");
      setError(MERMAID_MESSAGES.EMPTY_CHART);
      return;
    }

    let cancelled = false;
    const attempt = ++renderSeq.current;

    async function renderDiagram() {
      try {
        const renderedSvg = await enqueueMermaidRender(async () => {
          const scheme = resolveColorScheme(resolvedTheme);
          const renderId = `mermaid-${reactId}-${scheme}-${attempt}`;

          const renderPromise = (async () => {
            const mermaid = (await import("mermaid")).default;
            mermaid.initialize({
              startOnLoad: false,
              securityLevel: MERMAID_CONFIG.SECURITY_LEVEL,
              theme: scheme === "dark" ? MERMAID_CONFIG.THEME_DARK : MERMAID_CONFIG.THEME_LIGHT,
            });
            // Unique id per attempt — reused ids can stall Mermaid after Strict Mode remounts.
            const { svg: rendered } = await mermaid.render(renderId, definition);
            const cleaned = sanitizeSvg(rendered);
            if (!cleaned) {
              throw new Error(MERMAID_MESSAGES.RENDER_FAILED);
            }
            return cleaned;
          })();

          let timeoutId: ReturnType<typeof setTimeout> | undefined;
          const timeoutPromise = new Promise<never>((_, reject) => {
            timeoutId = setTimeout(() => {
              reject(new Error(MERMAID_MESSAGES.RENDER_FAILED));
            }, MERMAID_CONFIG.RENDER_TIMEOUT_MS);
          });

          try {
            return await Promise.race([renderPromise, timeoutPromise]);
          } finally {
            if (timeoutId !== undefined) clearTimeout(timeoutId);
          }
        });

        if (!cancelled) {
          setSvg(renderedSvg);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setSvg("");
          setError(err instanceof Error ? err.message : MERMAID_MESSAGES.RENDER_FAILED);
        }
      }
    }

    void renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [chart, resolvedTheme, reactId]);

  if (error) {
    return (
      <Column
        role="status"
        fillWidth
        marginTop="8"
        marginBottom="16"
        padding="16"
        gap="8"
        background="surface"
        border
        radius="m"
      >
        <Text variant="label-default-s" onBackground="danger-medium">
          {MERMAID_MESSAGES.RENDER_FAILED}
        </Text>
        <pre style={{ whiteSpace: "pre-wrap", fontSize: "0.75rem", opacity: 0.8 }}>{toChartString(chart)}</pre>
      </Column>
    );
  }

  if (!svg) {
    return (
      <Column role="status" fillWidth marginTop="8" marginBottom="16" padding="16">
        <Text variant="body-default-s" onBackground="neutral-weak">
          {MERMAID_MESSAGES.LOADING}
        </Text>
      </Column>
    );
  }

  return (
    <Column fillWidth marginTop="8" marginBottom="16" horizontal="center">
      <div
        role="img"
        aria-label="Diagram"
        style={{ width: "100%", overflowX: "auto", display: "flex", justifyContent: "center" }}
        /* biome-ignore lint/security/noDangerouslySetInnerHtml: Mermaid SVG with securityLevel strict; scripts/handlers stripped */
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </Column>
  );
}
