import type { Metadata } from "next";
import { CatalogPage } from "@/components/site/catalog-page";
import { catalogEntries, slugOf } from "@/lib/catalog";
import { backgroundGroups, backgroundSlugs } from "@/lib/families";
import { shareMetadata } from "@/lib/share";
import { source } from "@/lib/source";

const title = "Backgrounds";
const description = "Every PerceptionUI animated background: shaders and canvas scenes that sit behind content, each one file with no dependencies.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata({ path: "/backgrounds", title, description }),
};

export default function BackgroundsPage() {
  // In group order, so the numbers on the cards follow the chips.
  const bySlug = new Map(catalogEntries(source.getPages(), "components").map((entry) => [slugOf(entry), entry]));
  const entries = backgroundSlugs.flatMap((slug) => bySlug.get(slug) ?? []);
  return (
    <CatalogPage
      path="/backgrounds"
      title="Backgrounds"
      intro={`${entries.length} animated backgrounds that sit behind your content. Each one installs as a single file with no dependencies, and every setting is a prop.`}
      entries={entries}
      groups={backgroundGroups}
      searchLabel="Search backgrounds"
      favorites
    />
  );
}
