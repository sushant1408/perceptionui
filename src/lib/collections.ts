import { catalogEntries, slugOf } from "./catalog";
import { backgroundSlugs, chartSlugs, orbSlugs, textSlugs } from "./families";

/** A gallery page and what's in it. `sketch` names the drawing its card shows; "text" draws letters. */
export type Collection = { title: string; href: string; line: string; sketch: string };

/** Every gallery, in the order they're offered. A new collection joins Explore and the home page from here. */
export const COLLECTIONS: Collection[] = [
  { title: "Components", href: "/components", line: "Inputs, overlays, navigation and more.", sketch: "dialog" },
  { title: "Text animations", href: "/text-animations", line: "Text that arrives, loops and swaps.", sketch: "text" },
  { title: "Charts", href: "/charts", line: "Data that tells its story as it arrives.", sketch: "chart-bar" },
  { title: "Backgrounds", href: "/backgrounds", line: "Motion that stays behind the content.", sketch: "waves-background" },
  { title: "Orbs", href: "/orbs", line: "Something to talk to that shows it's listening.", sketch: "pearl-orb" },
  { title: "Utilities", href: "/utilities", line: "The motion and CSS for your own elements.", sketch: "scroll-fade" },
];

const claimed: Record<string, string[]> = {
  "/text-animations": textSlugs,
  "/charts": chartSlugs,
  "/backgrounds": backgroundSlugs,
  "/orbs": orbSlugs,
};

type Pages = Parameters<typeof catalogEntries>[0];

/** The component pages no other collection claims. */
export function componentEntries(pages: Pages) {
  const elsewhere = new Set(Object.values(claimed).flat());
  return catalogEntries(pages, "components").filter((entry) => !elsewhere.has(slugOf(entry)));
}

/** Every collection with how many pages it has. */
export function collectionsOf(pages: Pages): (Collection & { count: number })[] {
  const slugs = new Set(catalogEntries(pages, "components").map(slugOf));
  const countOf = (href: string) => {
    if (href === "/components") return componentEntries(pages).length;
    if (href === "/utilities") return catalogEntries(pages, "utilities").length;
    return claimed[href].filter((slug) => slugs.has(slug)).length;
  };
  return COLLECTIONS.map((collection) => ({ ...collection, count: countOf(collection.href) }));
}
