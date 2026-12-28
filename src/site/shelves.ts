import { backgroundGroups, textGroups } from "@/lib/families";
import { named, type Shelf } from "@/lib/shelves";

/**
 * This site's library by what people do with it: use it, read it, look at it, build from it. A new kind
 * of thing joins one of these as a group. A group with no pages doesn't show.
 */
export const SHELVES: Shelf[] = [
  { name: "Components", groups: named("Buttons", "Inputs", "Overlays", "Navigation", "Feedback", "Display", "Cards", "Charts") },
  { name: "Text", groups: textGroups },
  { name: "Visuals", groups: named("Backgrounds", "Effects", "Orbs").map((group) => (group.name === "Backgrounds" ? { ...group, parts: backgroundGroups } : group)) },
  { name: "Blocks", groups: named("Sections", "Templates") },
];

/** Shelves with nothing on them yet that this site names in the docs sidebar as coming. The free site has none. */
export const SOON: string[] = [];

/** The galleries on this site, by the shelf or group each one shows. */
export const GALLERIES: Record<string, string> = {
  Components: "/components",
  Text: "/text-animations",
  Charts: "/charts",
  Backgrounds: "/backgrounds",
  Orbs: "/orbs",
  Utilities: "/utilities",
};
