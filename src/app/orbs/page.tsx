import type { Metadata } from "next";
import { CatalogPage } from "@/components/site/catalog-page";
import { catalogEntries, slugOf } from "@/lib/catalog";
import { orbSlugs } from "@/lib/families";
import { shareMetadata } from "@/lib/share";
import { source } from "@/lib/source";

const title = "Orbs";
const description = "Every PerceptionUI orb: animated orbs for assistants and voice interfaces that can react to a microphone, each one file with no dependencies.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata({ path: "/orbs", title, description }),
};

export default function OrbsPage() {
  // In sidebar order, so the gallery reads like the docs section.
  const bySlug = new Map(catalogEntries(source.getPages(), "components").map((entry) => [slugOf(entry), entry]));
  const entries = orbSlugs.flatMap((slug) => bySlug.get(slug) ?? []);
  return (
    <CatalogPage
      path="/orbs"
      title="Orbs"
      intro={`${entries.length} animated orbs for assistants and voice interfaces. Turn on one prop and an orb reacts to the microphone or to your assistant's own voice.`}
      entries={entries}
      searchLabel="Search orbs"
      favorites
    />
  );
}
