import { families } from "./families";

export type ShelfGroup = { name: string; slugs: string[]; parts?: { name: string; slugs: string[] }[] };
export type Shelf = { name: string; groups: ShelfGroup[] };

/** The component families with these names, as the groups of a shelf. */
export const named = (...names: string[]): ShelfGroup[] => names.flatMap((name) => families.filter((family) => family.name === name));
