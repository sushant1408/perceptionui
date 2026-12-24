import { backgroundGroups, families, textGroups } from "./families";

export type ShelfGroup = { name: string; slugs: string[]; parts?: { name: string; slugs: string[] }[] };
export type Shelf = { name: string; groups: ShelfGroup[] };

const named = (...names: string[]): ShelfGroup[] => names.flatMap((name) => families.filter((family) => family.name === name));

/**
 * The library by what people do with it: use it, read it, look at it, build from it. A new kind of
 * thing joins one of these as a group, so there are always four. A group with no pages doesn't show.
 */
export const SHELVES: Shelf[] = [
  { name: "Components", groups: named("Buttons", "Inputs", "Overlays", "Navigation", "Feedback", "Display", "Cards", "Charts") },
  { name: "Text", groups: textGroups },
  { name: "Visuals", groups: named("Backgrounds", "Effects", "Orbs").map((group) => (group.name === "Backgrounds" ? { ...group, parts: backgroundGroups } : group)) },
  { name: "Blocks", groups: named("Sections", "Templates") },
];
