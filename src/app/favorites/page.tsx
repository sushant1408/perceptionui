import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { primaryInstallCommand } from "@/components/docs/copy-markdown";
import { FavoritesList } from "@/components/favorites/favorites-list";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { catalogEntries, slugOf } from "@/lib/catalog";
import { type FavoriteEntry, installUrlsOf } from "@/lib/favorites-install";
import { source } from "@/lib/source";
import { Toaster } from "@/registry/perception/ui/toast";

// Every visitor's list is their own, so search engines get nothing here.
export const metadata: Metadata = {
  title: "Favorites",
  description: "The components you saved, with one command to install them all.",
  robots: { index: false },
};

/** Every component page with its gallery number and install URLs, read once at build time. */
async function favoriteEntries(): Promise<FavoriteEntry[]> {
  "use cache";
  cacheLife("max");
  const pages = source.getPages();
  return Promise.all(
    catalogEntries(pages, "components").map(async (entry, i) => {
      // Every entry was made from one of these pages.
      const page = pages.find((p) => p.url === entry.url)!;
      const command = primaryInstallCommand(await page.data.getText("raw"));
      return { ...entry, slug: slugOf(entry), n: i + 1, installUrls: installUrlsOf(command) };
    }),
  );
}

export default async function FavoritesPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 pt-10 pb-24">
        <div className="flex max-w-3xl flex-col gap-4">
          <h1 className="text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl">Favorites</h1>
          <p className="max-w-[65ch] text-lg text-pretty text-muted-foreground">
            The components you saved in this browser. Install them all with one command, or open any of them.
          </p>
        </div>
        <FavoritesList entries={await favoriteEntries()} />
      </main>
      <SiteFooter />
      <Toaster />
    </div>
  );
}
