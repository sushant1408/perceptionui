import type { Metadata } from "next";
import { shareMetadata } from "@/lib/share";
import { CatalogPage } from "@/components/site/catalog-page";
import { catalogEntries } from "@/lib/catalog";
import { source } from "@/lib/source";

const title = "Utilities";
const description = "PerceptionUI utilities: the motion and CSS behind the components, for your own elements.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata({ path: "/utilities", title, description }),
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
