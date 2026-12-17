import type { ReactNode } from "react";
import type { CatalogEntry } from "@/lib/catalog";
import type { textGroups } from "@/lib/families";
import { CatalogGrid } from "./catalog-grid";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** A gallery page: the site header, a title and intro, and the grid of docs pages. */
export function CatalogPage({
  current,
  title,
  intro,
  entries,
  searchLabel,
  favorites,
  groups,
}: {
  current: "/components" | "/text-animations" | "/utilities";
  title: string;
  intro: ReactNode;
  entries: CatalogEntry[];
  searchLabel?: string;
  favorites?: boolean;
  groups?: typeof textGroups;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader current={current} />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 pt-10 pb-24">
        <div className="flex max-w-3xl flex-col gap-4">
          <h1 className="text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl">{title}</h1>
          <p className="max-w-[65ch] text-lg text-pretty text-muted-foreground">{intro}</p>
        </div>
        <CatalogGrid entries={entries} groups={groups} searchLabel={searchLabel} favorites={favorites} />
      </main>
      <SiteFooter />
    </div>
  );
}
