"use client";

import { Heart, Trash2 } from "lucide-react";
import Link from "next/link";
import { InstallCopyButton, toManager, usePackageManager } from "@/components/docs/package-manager";
import { CatalogCard } from "@/components/site/catalog-grid";
import { removeFavorite, restoreFavorite, useFavorites } from "@/lib/favorites";
import { type FavoriteEntry, favoritesInstallCommand } from "@/lib/favorites-install";
import { Button, buttonVariants } from "@/registry/perception/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/registry/perception/ui/empty";
import { toast } from "@/registry/perception/ui/toast";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";

function RemoveButton({ entry }: { entry: FavoriteEntry }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Remove from favorites"
            onClick={() => {
              removeFavorite(entry.slug);
              toast.add({
                title: `Removed ${entry.title}`,
                actionProps: { children: "Undo", onClick: () => restoreFavorite(entry.slug) },
              });
            }}
          />
        }
      >
        <Trash2 aria-hidden strokeWidth={1.75} />
      </TooltipTrigger>
      <TooltipContent>Remove from favorites</TooltipContent>
    </Tooltip>
  );
}

/**
 * The visitor's shortlist: one command that installs every saved component, then their cards in
 * gallery order. `entries` is every component page; the saved ones come from this browser's storage.
 */
export function FavoritesList({ entries }: { entries: FavoriteEntry[] }) {
  const favorites = useFavorites();
  const manager = usePackageManager();

  // Until the page hydrates the list is unknown: hold one row of cards' height so nothing jumps.
  if (favorites === null) return <div aria-hidden className="h-[318px]" />;

  const saved = entries.filter((entry) => favorites.includes(entry.slug));
  const command = favoritesInstallCommand(saved);

  if (!saved.length || !command) {
    return (
      <Empty className="rounded-2xl border border-dashed border-border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Heart aria-hidden />
          </EmptyMedia>
          <EmptyTitle>No favorites yet</EmptyTitle>
          <EmptyDescription>Save components with the heart on their page or card, then install them all from here.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Link href="/components" className={buttonVariants({ variant: "outline" })}>
            Browse components
          </Link>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3 rounded-xl bg-muted/60 py-2 ps-4 pe-2 shadow-[inset_0_0_0_1px_var(--border)]">
        <code className="min-w-0 flex-1 truncate font-mono text-sm text-muted-foreground" title={toManager(command, manager)}>
          {toManager(command, manager)}
        </code>
        <InstallCopyButton command={command} />
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {saved.map((entry) => (
          <CatalogCard key={entry.slug} entry={entry} n={entry.n} action={<RemoveButton entry={entry} />} />
        ))}
      </ul>
    </div>
  );
}
