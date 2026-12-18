import type { Metadata } from "next";
import { CatalogPage } from "@/components/site/catalog-page";
import { catalogEntries, slugOf } from "@/lib/catalog";
import { textGroups, textSlugs } from "@/lib/families";
import { shareMetadata } from "@/lib/share";
import { source } from "@/lib/source";

const title = "Text animations";
const description = "Every PerceptionUI text animation: entrances, loops, word swaps, numbers, pointer and scroll effects, each built on GSAP.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata({ path: "/text-animations", title, description }),
};

export default function TextAnimationsPage() {
  // In group order, so the numbers on the cards follow the chips.
  const bySlug = new Map(catalogEntries(source.getPages(), "components").map((entry) => [slugOf(entry), entry]));
  const entries = textSlugs.flatMap((slug) => bySlug.get(slug) ?? []);
  return (
    <CatalogPage
      current="/text-animations"
      title="Text animations"
      intro={`${entries.length} text animations on GSAP. Each one installs on its own, with its own page and settings.`}
      entries={entries}
      groups={textGroups}
      searchLabel="Search text animations"
    />
  );
}
