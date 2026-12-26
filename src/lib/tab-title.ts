/** The tab title with the number of waiting items in front: "(2) Verwaltung | Yetenbi". */
export function titleWithCount(title: string, n: number) {
  const base = title.replace(/^\(\d+\)\s*/, "");
  // Empty for a moment while the page changes: leave it. Browsers trim "(2) " to "(2)", so writing it would never settle.
  if (!base) return title;
  return n > 0 ? `(${n}) ${base}` : base;
}
