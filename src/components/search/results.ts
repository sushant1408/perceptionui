import type { SearchResultItem, SearchResultRecord } from "fumadocs-core/search/client";
import type { SearchEntry, SearchSection } from "@/lib/search-entries";

/** A row in the search list: a page, or a place inside one. */
export type ResultRow = { id: string; url: string; title: string; kind: "page" | "section"; page: SearchEntry | null };

export type ResultGroup = {
  section: SearchSection;
  heading: "Components" | "Text animations" | "Utilities" | "Guides";
  rows: ResultRow[];
};

const order: { section: SearchSection; heading: ResultGroup["heading"] }[] = [
  { section: "components", heading: "Components" },
  { section: "text", heading: "Text animations" },
  { section: "utilities", heading: "Utilities" },
  { section: "guides", heading: "Guides" },
];

/** The text a reader sees: no tags, code ticks, emphasis or link targets, one space between words. */
const plain = (content: string) =>
  content
    .replace(/<[^>]*>/g, " ")
    .replace(/`/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|\*|\b_)(\S(?:.*?\S)?)\1/g, "$2")
    .replace(/\s+/g, " ")
    .trim();

const pagePath = (url: string) => url.split("#")[0];

/**
 * Search results as the dialog lists them: grouped by where the page lives, each page followed by
 * the places inside it that matched. Results for pages the site doesn't list are left out.
 */
export function groupResults(items: SearchResultItem[], entries: SearchEntry[]): ResultGroup[] {
  const byUrl = new Map(entries.map((entry) => [entry.url, entry]));
  const records = items.flatMap((item): SearchResultRecord[] => (item.type === "table" ? item.rows : [item]));

  // Pages in the order search ranked them, each with its own matching places.
  const pages = new Map<string, ResultRow[]>();
  for (const record of records) {
    const entry = byUrl.get(pagePath(record.url));
    if (!entry) continue;
    if (!pages.has(entry.url)) pages.set(entry.url, [{ id: entry.url, url: entry.url, title: entry.title, kind: "page", page: entry }]);
    if (record.type === "page") continue;
    const title = plain(record.content);
    if (title) pages.get(entry.url)!.push({ id: record.id, url: record.url, title, kind: "section", page: entry });
  }

  return order
    .map(({ section, heading }) => ({
      section,
      heading,
      rows: [...pages.entries()].filter(([url]) => byUrl.get(url)!.section === section).flatMap(([, rows]) => rows),
    }))
    .filter((group) => group.rows.length > 0);
}
