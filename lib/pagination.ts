/** Compact page list: 1 … 4 5 6 … 24 */
export function getVisiblePages(
  current: number,
  total: number,
  siblingCount = 1
): Array<number | "ellipsis"> {
  if (total <= 1) return total === 1 ? [1] : [];
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages = new Set<number>();
  pages.add(1);
  pages.add(total);

  const start = Math.max(2, current - siblingCount);
  const end = Math.min(total - 1, current + siblingCount);

  for (let i = start; i <= end; i++) pages.add(i);

  // Keep neighbors of edges so we don't get 1 … 2
  if (current - siblingCount <= 3) {
    for (let i = 2; i <= Math.min(4, total - 1); i++) pages.add(i);
  }
  if (current + siblingCount >= total - 2) {
    for (let i = Math.max(2, total - 3); i <= total - 1; i++) pages.add(i);
  }

  const sorted = Array.from(pages).sort((a, b) => a - b);
  const result: Array<number | "ellipsis"> = [];

  for (let i = 0; i < sorted.length; i++) {
    const page = sorted[i];
    if (i > 0 && page - sorted[i - 1] > 1) {
      result.push("ellipsis");
    }
    result.push(page);
  }

  return result;
}
