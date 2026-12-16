import type { CatalogEntry } from "@/lib/catalog";

/** A component page as /favorites lists it: its gallery number and the URLs its install adds. */
export type FavoriteEntry = CatalogEntry & { slug: string; n: number; installUrls: string[] };

const REGISTRY_URL = /https:\/\/perceptionui\.dev\/r\/[a-z0-9-]+\.json/g;

/** The registry URLs in a page's install command. Date Picker's names Calendar and Popover. */
export function installUrlsOf(command: string | null): string[] {
  return command?.match(REGISTRY_URL) ?? [];
}

/** One shadcn command that adds every saved component, each URL once. Null when there's nothing to add. */
export function favoritesInstallCommand(entries: FavoriteEntry[]): string | null {
  const urls = [...new Set(entries.flatMap((entry) => entry.installUrls))];
  return urls.length ? `npx shadcn@latest add ${urls.join(" ")}` : null;
}
