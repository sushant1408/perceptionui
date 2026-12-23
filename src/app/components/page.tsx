import type { Metadata } from "next";
import { shareMetadata } from "@/lib/share";
import { CatalogPage } from "@/components/site/catalog-page";
import { componentEntries } from "@/lib/collections";
import { source } from "@/lib/source";

const title = "Components";
const description = "Every PerceptionUI component: accessible React components built on Base UI and Tailwind CSS.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata({ path: "/components", title, description }),
};

export default function ComponentsPage() {
  const entries = componentEntries(source.getPages());
  return (
    <CatalogPage
      path="/components"
      title="Components"
      intro={`${entries.length} components built on Base UI and Tailwind CSS. Each one installs with the shadcn CLI or copies in by hand, and every page has live examples you can try.`}
      entries={entries}
      searchLabel="Search components"
      favorites
    />
  );
}
