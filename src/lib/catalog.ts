export type CatalogSection = "components" | "utilities";
export type CatalogEntry = { title: string; description: string; url: string };

export const slugOf = (entry: CatalogEntry) => entry.url.split("/").pop() ?? "";

/** The pages in one docs section, alphabetically, without the section's own index page. */
export function catalogEntries(
  pages: readonly { url: string; data: { title?: string; description?: string } }[],
  section: CatalogSection,
): CatalogEntry[] {
  const prefix = `/docs/${section}/`;
  return pages
    .filter((page) => page.url.startsWith(prefix) && page.url.length > prefix.length)
    .map((page) => ({ title: page.data.title ?? "", description: page.data.description ?? "", url: page.url }))
    .sort((a, b) => a.title.localeCompare(b.title, "en"));
}
