/**
 * Resolve a design token colour ("forest") to its value from the CSS
 * variables in globals.css, for canvas / PDF / SVG exports that can't use
 * Tailwind classes. Keeps hex values out of components.
 */
export function tokenColor(name: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();
  if (!v) throw new Error(`Unknown colour token: ${name}`);
  return v;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
