/**
 * Serializes Mermaid initialize + render calls so concurrent diagrams
 * cannot race on `mermaid.initialize`.
 */
type MermaidTask<T> = () => Promise<T>;

let chain: Promise<unknown> = Promise.resolve();

export function enqueueMermaidRender<T>(task: MermaidTask<T>): Promise<T> {
  const run = chain.then(() => task(), () => task());
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}
