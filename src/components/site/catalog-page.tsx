import type { ReactNode } from "react";
import type { CatalogEntry } from "@/lib/catalog";
import type { textGroups } from "@/lib/families";
import { collectionsOf } from "@/lib/collections";
import { source } from "@/lib/source";
import { CatalogGrid } from "./catalog-grid";
import { Explore } from "./explore";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** A gallery page: the site header, a title and intro, anything in `lead`, the grid of docs pages, and a way on to the other galleries. */
export function CatalogPage({
  path,
  title,
  intro,
  entries,
  searchLabel,
  favorites,
  groups,
  lead,
}: {
  /** The page's own address, which Explore leaves out. */
  path: string;
  title: string;
  intro: ReactNode;
  entries: CatalogEntry[];
  searchLabel?: string;
  favorites?: boolean;
  groups?: typeof textGroups;
  lead?: ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 pt-10 pb-24">
        <div className="flex max-w-3xl flex-col gap-4">
          <h1 className="text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl">{title}</h1>
          <p className="max-w-[65ch] text-lg text-pretty text-muted-foreground">{intro}</p>
        </div>
        {lead}
        <CatalogGrid entries={entries} groups={groups} searchLabel={searchLabel} favorites={favorites} />
        <Explore collections={collectionsOf(source.getPages())} current={path} />
      </main>
      <SiteFooter />
    </div>
  );
}
