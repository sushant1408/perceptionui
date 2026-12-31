import type { Metadata } from "next";
import { GeneratorLink } from "@/components/gradient/generator-link";
import { CatalogPage } from "@/components/site/catalog-page";
import { catalogEntries, slugOf } from "@/lib/catalog";
import { backgroundGroups, backgroundSlugs } from "@/lib/families";
import { shareMetadata } from "@/lib/share";
import { source } from "@/lib/source";

const title = "Backgrounds";
const description = "Every PerceptionUI background: moving scenes, and still gradients, grids and textures that sit behind content, each one file with no dependencies.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata({ path: "/backgrounds", title, description }),
};

export default function BackgroundsPage() {
  // In group order, so the cards follow the filters.
  const bySlug = new Map(catalogEntries(source.getPages(), "components").map((entry) => [slugOf(entry), entry]));
  const entries = backgroundSlugs.flatMap((slug) => bySlug.get(slug) ?? []);
  return (
    <CatalogPage
      path="/backgrounds"
      title="Backgrounds"
      intro="Backgrounds that sit behind your content, moving or still. Each one installs as a single file with no dependencies, and every setting is a prop."
      entries={entries}
      groups={backgroundGroups}
      lead={<GeneratorLink />}
      searchLabel="Search backgrounds"
      favorites
    />
  );
}
