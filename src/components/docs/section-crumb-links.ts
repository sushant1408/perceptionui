import type { ReactNode } from "react";

// Docs sections have no page of their own, so their label leads to the section's gallery.
const GALLERIES: Record<string, string> = {
  Components: "/components",
  "Text animations": "/text-animations",
  Charts: "/charts",
  Backgrounds: "/backgrounds",
  Orbs: "/orbs",
  Utilities: "/utilities",
};

export function linkSections<T extends { name: ReactNode; url?: string }>(items: T[]): (T & { url?: string })[] {
  return items.map((item) => ({ ...item, url: item.url ?? (typeof item.name === "string" ? GALLERIES[item.name] : undefined) }));
}
