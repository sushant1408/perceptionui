import type { Metadata } from "next";
import { CatalogPage } from "@/components/site/catalog-page";
import { catalogEntries } from "@/lib/catalog";
import { source } from "@/lib/source";

export const metadata: Metadata = {
  title: "Components",
  description: "Every PerceptionUI component: accessible React components built on Base UI and Tailwind CSS.",
};

export default function ComponentsPage() {
  const entries = catalogEntries(source.getPages(), "components");
  return (
    <CatalogPage
      current="/components"
      title="Components"
      intro={`${entries.length} components built on Base UI and Tailwind CSS. Each one installs with the shadcn CLI or copies in by hand, and every page has live examples you can try.`}
      entries={entries}
      searchLabel="Search components"
    />
  );
}
