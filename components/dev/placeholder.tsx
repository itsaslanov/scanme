import type { ReactNode } from "react";

/**
 * Temporary scaffold for route placeholders. Shows which screen a route is
 * and the data it receives, so routing and the data layer can be checked
 * before the real UI is built. Delete once every screen is built.
 */
export function Placeholder({
  screen,
  spec,
  children,
}: {
  /** e.g. "03 · Menu" */
  screen: string;
  /** e.g. "docs/design/mobile.md → 03" */
  spec: string;
  children?: ReactNode;
}) {
  return (
    <section className="mx-auto w-full max-w-3xl space-y-4 p-6">
      <header className="border-b border-dashed border-neutral-300 pb-3">
        <p className="font-mono text-xs text-neutral-400">placeholder · {spec}</p>
        <h1 className="text-2xl font-extrabold">{screen}</h1>
      </header>
      {children}
    </section>
  );
}

export function DataDump({ data }: { data: unknown }) {
  return (
    <pre className="max-h-96 overflow-auto rounded-lg bg-neutral-100 p-3 text-xs">
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}
