import { cacheLife } from "next/cache";
import { primaryInstallCommand } from "@/components/docs/copy-markdown";
import { families, textGroups, textSlugs } from "@/lib/families";
import { source } from "@/lib/source";

export type SearchSection = "components" | "text" | "utilities" | "guides";

/** One docs page as the site search knows it. */
export type SearchEntry = {
  url: string;
  title: string;
  description: string;
  section: SearchSection;
  /** The gallery family or text group it belongs to. */
  family: string | null;
  /** The command its Installation section shows first. */
  install: string | null;
  slug: string;
};

function sectionOf(url: string, slug: string): SearchSection {
  if (url.startsWith("/docs/utilities/")) return "utilities";
  if (url.startsWith("/docs/components/")) return textSlugs.includes(slug) ? "text" : "components";
  return "guides";
}

const familyOf = (slug: string) =>
  families.find((family) => family.slugs.includes(slug))?.name ?? textGroups.find((group) => group.slugs.includes(slug))?.name ?? null;

export function toSearchEntry(page: { url: string; data: { title?: string; description?: string } }, raw: string): SearchEntry {
  const slug = page.url.split("/").pop() ?? "";
  const section = sectionOf(page.url, slug);
  return {
    url: page.url,
    title: page.data.title ?? "",
    description: page.data.description ?? "",
    section,
    family: section === "guides" ? null : familyOf(slug),
    // A guide's commands set up a project or a framework; they aren't this page's install.
    install: section === "guides" ? null : primaryInstallCommand(raw),
    slug,
  };
}

/** Every docs page for the site search, read once per build. */
export async function searchEntries(): Promise<SearchEntry[]> {
  "use cache";
  cacheLife("max");
  return Promise.all(source.getPages().map(async (page) => toSearchEntry(page, await page.data.getText("raw"))));
}
