import type { MermaidRenderTask } from "@/lib/interfaces";

/**
 * Serializes Mermaid initialize + render calls so concurrent diagrams
 * cannot race on `mermaid.initialize`.
 */
let chain: Promise<unknown> = Promise.resolve();

export function enqueueMermaidRender<T>(task: MermaidRenderTask<T>): Promise<T> {
  const run = chain.then(() => task(), () => task());
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}
