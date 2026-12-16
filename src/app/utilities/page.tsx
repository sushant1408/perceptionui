import type { Metadata } from "next";
import { CatalogPage } from "@/components/site/catalog-page";
import { catalogEntries } from "@/lib/catalog";
import { source } from "@/lib/source";

export const metadata: Metadata = {
  title: "Utilities",
  description: "PerceptionUI utilities: the motion and CSS behind the components, for your own elements.",
};

export default function UtilitiesPage() {
  const entries = catalogEntries(source.getPages(), "utilities");
  return (
    <CatalogPage
      current="/utilities"
      title="Utilities"
      intro="The motion and CSS behind the components, packaged for your own elements. Each one works with any markup, not only PerceptionUI components."
      entries={entries}
    />
  );
}
