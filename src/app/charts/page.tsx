import type { Metadata } from "next";
import { CatalogPage } from "@/components/site/catalog-page";
import { ChartGuide } from "@/components/site/chart-guide";
import { catalogEntries, slugOf } from "@/lib/catalog";
import { chartSlugs } from "@/lib/families";
import { shareMetadata } from "@/lib/share";
import { source } from "@/lib/source";

const title = "Charts";
const description = "Every PerceptionUI chart: area, bar, line, pie, radar, radial, scatter, composed and funnel, built on Recharts.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata({ path: "/charts", title, description }),
};

export default function ChartsPage() {
  // In sidebar order, so the gallery reads like the docs section.
  const bySlug = new Map(catalogEntries(source.getPages(), "components").map((entry) => [slugOf(entry), entry]));
  const entries = chartSlugs.flatMap((slug) => bySlug.get(slug) ?? []);
  return (
    <CatalogPage
      path="/charts"
      title="Charts"
      intro={`${entries.length} chart types on Recharts. Each one has its own page with examples, the install steps and the API.`}
      lead={<ChartGuide />}
      entries={entries}
      searchLabel="Search charts"
      favorites
    />
  );
}
