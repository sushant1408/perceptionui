import type { ReactNode } from "react";
import { GALLERIES } from "@/site/shelves";

/** Gives each label the page it stands for. Shelves and groups have none, so they lead to the gallery that shows them, if this site has one. */
export function linkSections<T extends { name: ReactNode; url?: string }>(items: T[]): (T & { url?: string })[] {
  return items.map((item) => ({ ...item, url: item.url ?? (typeof item.name === "string" ? GALLERIES[item.name] : undefined) }));
}
