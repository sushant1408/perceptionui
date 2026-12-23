/** A star count as GitHub shows it: 999, 1.2k, 12.3k, 1.3m. */
export function formatStars(stars: number): string {
  const short = (n: number, unit: string) => `${n.toFixed(1).replace(/\.0$/, "")}${unit}`;
  if (stars < 1000) return String(stars);
  if (stars < 1_000_000) return short(stars / 1000, "k");
  return short(stars / 1_000_000, "m");
}
