/**
 * Patterns: docs pages built from other components, with no component of their own (as in shadcn).
 * Each names the components its examples are built from.
 */
export const PATTERNS: Record<string, readonly string[]> = {
  "chart-area": ["chart", "card"],
  "chart-bar": ["chart", "card"],
  "chart-composed": ["chart", "card"],
  "chart-funnel": ["chart", "card"],
  "chart-line": ["chart", "card"],
  "chart-pie": ["chart", "card"],
  "chart-radar": ["chart", "card"],
  "chart-radial": ["chart", "card"],
  "chart-scatter": ["chart", "card"],
  "date-picker": ["calendar", "popover"],
};
