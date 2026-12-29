import { catalogEntries, slugOf } from "./catalog";
import { backgroundSlugs, chartSlugs, orbSlugs, textSlugs } from "./families";

/** A gallery page and what's in it. `sketch` names the drawing its card shows; "text" draws letters. */
export type Collection = { title: string; href: string; line: string; sketch: string };

/** The galleries on offer, in order. Utilities has a page too, but it's left to the docs. A new collection joins Explore and the home page from here. */
export const COLLECTIONS: Collection[] = [
  { title: "Components", href: "/components", line: "Inputs, overlays, navigation and more.", sketch: "dialog" },
  { title: "Text animations", href: "/text-animations", line: "Text that arrives, loops and swaps.", sketch: "text" },
  { title: "Charts", href: "/charts", line: "Data that tells its story as it arrives.", sketch: "chart-bar" },
  { title: "Backgrounds", href: "/backgrounds", line: "Light, pattern and motion that stay behind the content.", sketch: "waves-background" },
  { title: "Orbs", href: "/orbs", line: "Something to talk to that shows it's listening.", sketch: "pearl-orb" },
];

type Pages = Parameters<typeof catalogEntries>[0];

/** The component pages no other collection claims. */
export function componentEntries(pages: Pages) {
  const elsewhere = new Set([...textSlugs, ...chartSlugs, ...backgroundSlugs, ...orbSlugs]);
  return catalogEntries(pages, "components").filter((entry) => !elsewhere.has(slugOf(entry)));
}
