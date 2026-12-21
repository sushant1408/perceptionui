"use client";

import { useFetchSearch } from "fumadocs-core/search/client";
import type { SharedProps } from "fumadocs-ui/contexts/search";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Box,
  Check,
  Clock,
  Copy,
  CornerDownLeft,
  Download,
  ExternalLink,
  FileText,
  Hash,
  Heart,
  HeartOff,
  LayoutGrid,
  Link2,
  type LucideIcon,
  Monitor,
  Moon,
  Sun,
  Type,
  Wrench,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { type KeyboardEvent, type ReactNode, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { applyChoice } from "@/brand/theme";
import { BrandLogo } from "@/components/brand-logo";
import { setPackageManager, toManager, usePackageManager } from "@/components/docs/package-manager";
import { useThemeChoice } from "@/components/site/reveal";
import { toggleFavorite, useFavorites } from "@/lib/favorites";
import { useRecentPages } from "@/lib/recent-pages";
import type { SearchEntry, SearchSection } from "@/lib/search-entries";
import { cn } from "@/registry/perception/lib/utils";
import { Command, CommandDialog, CommandGroup, CommandInput, CommandItem, CommandList } from "@/registry/perception/ui/command";
import { Kbd } from "@/registry/perception/ui/kbd";
import { Spinner } from "@/registry/perception/ui/spinner";
import { matchActions, SITE_ACTIONS, type SiteAction } from "./actions";
import { groupResults } from "./results";
import { useSearchEntries } from "./search-entries-provider";

type Row = {
  value: string;
  title: string;
  icon: ReactNode;
  description?: string;
  indent?: boolean;
  checked?: boolean;
  install: string | null;
  run: () => void;
};

type Group = { heading: string; rows: Row[] };

const sectionIcons: Record<SearchSection, LucideIcon> = { components: Box, text: Type, utilities: Wrench, guides: FileText };
const actionIcons: Record<string, LucideIcon> = {
  "goto-components": LayoutGrid,
  "goto-text": Type,
  "goto-utilities": Wrench,
  "goto-favorites": Heart,
  "goto-introduction": BookOpen,
  "goto-installation": Download,
  "goto-dark-mode": Moon,
  "theme-system": Monitor,
  "theme-light": Sun,
  "theme-dark": Moon,
  x: ExternalLink,
  issue: ExternalLink,
};

const icon = (Icon: LucideIcon) => <Icon aria-hidden />;

/** Common components, offered before typing for quick access. */
const POPULAR = ["button", "input", "dialog", "select", "dropdown-menu", "toast"];

const noSubscription = () => () => {};
const onApple = () => /mac|iphone|ipad/i.test(navigator.userAgent);

/**
 * The site's search and command menu, in Fumadocs' search slot. Typed queries search every docs page;
 * before typing it offers this page's actions, recent pages, favorites, places to go and settings.
 */
export function SiteSearch({ open, onOpenChange, dialogHandle }: SharedProps) {
  const entries = useSearchEntries();
  const router = useRouter();
  const pathname = usePathname();
  const { search, onSearchChange, isLoading, data, error } = useFetchSearch({ api: "/api/search", delayMs: 100 });
  const recent = useRecentPages();
  const favorites = useFavorites();
  const manager = usePackageManager();
  const themeChoice = useThemeChoice();
  // The server can't know the platform, so it renders Cmd; the browser swaps in Ctrl off Apple devices.
  const mod = useSyncExternalStore(noSubscription, onApple, () => true) ? "⌘" : "Ctrl";

  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [slowSearch, setSlowSearch] = useState<string | null>(null);

  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(null), 1500);
    return () => clearTimeout(timer);
  }, [flash]);

  // The spinner only shows once a search has kept the visitor waiting 400ms.
  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(() => setSlowSearch(search), 400);
    return () => clearTimeout(timer);
  }, [isLoading, search]);

  const byUrl = useMemo(() => new Map(entries.map((entry) => [entry.url, entry])), [entries]);
  const bySlug = useMemo(
    () => new Map(entries.filter((entry) => entry.section === "components" || entry.section === "text").map((entry) => [entry.slug, entry])),
    [entries],
  );

  const close = () => onOpenChange(false);
  const copy = (text: string, message: string) => {
    void navigator.clipboard.writeText(text).then(() => setFlash(message));
  };
  const go = (url: string) => {
    router.push(url);
    close();
  };

  const pageRow = (entry: SearchEntry, value: string, Icon?: LucideIcon): Row => ({
    value,
    title: entry.title,
    icon: icon(Icon ?? sectionIcons[entry.section]),
    description: entry.description,
    install: entry.install,
    run: () => go(entry.url),
  });

  const actionRow = (action: SiteAction): Row => {
    const { run } = action;
    const checked = (run.kind === "theme" && run.choice === themeChoice) || (run.kind === "manager" && run.manager === manager);
    return {
      value: action.id,
      title: action.label,
      icon:
        run.kind === "manager" ? (
          <BrandLogo name={run.manager} className="size-4" />
        ) : action.id === "github" ? (
          <BrandLogo name="github" className="size-4" />
        ) : (
          icon(actionIcons[action.id] ?? ExternalLink)
        ),
      description: action.description,
      checked,
      install: null,
      run: () => {
        if (run.kind === "navigate") go(run.href);
        else if (run.kind === "theme") applyChoice(run.choice);
        else if (run.kind === "manager") setPackageManager(run.manager);
        else {
          window.open(run.href, "_blank", "noopener,noreferrer");
          close();
        }
      },
    };
  };

  const actionGroups = (actions: SiteAction[]): Group[] =>
    (["Go to", "Theme", "Package manager", "Links"] as const)
      .map((heading) => ({ heading, rows: actions.filter((action) => action.group === heading).map(actionRow) }))
      .filter((group) => group.rows.length > 0);

  const query = search.trim();
  const current = byUrl.get(pathname);
  let groups: Group[];
  let empty: string | null = null;

  if (!query) {
    groups = [];
    if (current?.install) {
      const install = current.install;
      const saved = favorites?.includes(current.slug) ?? false;
      const rows: Row[] = [
        {
          value: "this:install",
          title: "Copy install command",
          icon: icon(Copy),
          description: toManager(install, manager),
          install,
          run: () => copy(toManager(install, manager), "Copied install command"),
        },
      ];
      if (current.section === "components" || current.section === "text")
        rows.push({
          value: "this:favorite",
          title: saved ? "Remove from favorites" : "Add to favorites",
          icon: icon(saved ? HeartOff : Heart),
          install,
          run: () => toggleFavorite(current.slug),
        });
      rows.push({
        value: "this:link",
        title: "Copy page link",
        icon: icon(Link2),
        install,
        run: () => copy(`${location.origin}${current.url}`, "Copied page link"),
      });
      groups.push({ heading: "This page", rows });
    }
    const recentRows = (recent ?? [])
      .filter((url) => url !== pathname)
      .flatMap((url) => (byUrl.has(url) ? [pageRow(byUrl.get(url)!, `recent:${url}`, Clock)] : []));
    if (recentRows.length) groups.push({ heading: "Recent", rows: recentRows });
    const favoriteRows = (favorites ?? []).flatMap((slug) => (bySlug.has(slug) ? [pageRow(bySlug.get(slug)!, `favorite:${slug}`, Heart)] : []));
    if (favoriteRows.length) groups.push({ heading: "Favorites", rows: favoriteRows });
    const shown = new Set([...recentRows, ...favoriteRows].map((row) => row.title));
    const popularRows = POPULAR.flatMap((slug) => {
      const entry = bySlug.get(slug);
      return entry && !shown.has(entry.title) ? [pageRow(entry, `popular:${slug}`)] : [];
    });
    if (popularRows.length) groups.push({ heading: "Popular", rows: popularRows });
    groups.push(...actionGroups(SITE_ACTIONS));
  } else {
    const results = data ? groupResults(data.items, entries) : [];
    groups = results.map((group) => ({
      heading: group.heading,
      rows: group.rows.map((row): Row =>
        row.kind === "page" && row.page
          ? pageRow(row.page, `result:${row.id}`)
          : {
              value: `result:${row.id}`,
              title: row.title,
              icon: icon(Hash),
              indent: true,
              install: row.page?.install ?? null,
              run: () => go(row.url),
            },
      ),
    }));
    groups.push(...actionGroups(matchActions(query, SITE_ACTIONS)));
    if (groups.length === 0 && (data || error) && !isLoading) {
      // A failed search never ran, so it can't claim there were no results.
      empty = error && data?.query !== query ? "Search is unavailable right now." : `No results for "${query}"`;
      groups = actionGroups(SITE_ACTIONS.filter((action) => action.id === "goto-components" || action.id === "goto-text"));
    }
  }

  const rows = new Map(groups.flatMap((group) => group.rows.map((row) => [row.value, row])));
  const highlightedRow = highlighted ? rows.get(highlighted) : undefined;
  const slow = isLoading && slowSearch === search;

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "c") return;
    // Text selected in the field is the visitor's to copy.
    if (event.currentTarget.selectionStart !== event.currentTarget.selectionEnd) return;
    const install = highlightedRow?.install;
    if (!install) return;
    event.preventDefault();
    copy(toManager(install, manager), "Copied install command");
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      handle={dialogHandle}
      size="lg"
      title="Search PerceptionUI"
      description="Search the docs, or run an action."
    >
      <Command filter={false} label="Search PerceptionUI" onHighlightChange={setHighlighted}>
        <div className="relative">
          <CommandInput
            value={search}
            onValueChange={onSearchChange}
            onKeyDown={onKeyDown}
            placeholder="Search docs and actions..."
            className="pe-8"
          />
          {slow ? <Spinner aria-label="Searching" className="absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /> : null}
        </div>
        <CommandList className="max-h-[min(26rem,60dvh)]">
            {empty ? (
              <p data-slot="search-empty" className="px-3 pt-5 pb-3 text-center text-sm text-balance text-muted-foreground">
                {empty}
              </p>
            ) : null}
            {groups.map((group) => (
              <CommandGroup key={group.heading} heading={group.heading}>
                {group.rows.map((row) => (
                  <CommandItem
                    // Rows from a new answer are new rows, so Command highlights the first of them.
                    key={`${data?.query ?? ""}:${row.value}`}
                    value={row.value}
                    onSelect={row.run}
                    // A row with a description grows past Command's one-line height to hold both lines.
                    className={cn("pointer-coarse:min-h-11", row.indent && "ps-7", row.description && "h-auto py-2")}
                  >
                    {row.icon}
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span data-slot="search-title" className="truncate">{row.title}</span>
                      {row.description ? <span className="truncate text-xs text-muted-foreground">{row.description}</span> : null}
                    </span>
                    {row.checked ? <Check data-slot="search-check" aria-label="Current" className="ms-auto" /> : null}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
        </CommandList>
        <div
          data-slot="search-footer"
          // Key hints mean nothing on touch, and ⌘C can't be pressed there; a copy message still shows.
          className={cn(
            "flex h-10 items-center gap-4 border-t border-border px-3 text-xs text-muted-foreground",
            !flash && "pointer-coarse:hidden",
          )}
        >
          {/* Only the copy message is announced; the key hints change with every move. */}
          <span data-slot="search-status" aria-live="polite" className={flash ? "flex items-center gap-1.5 text-foreground" : "sr-only"}>
            {flash ? (
              <>
                <Check aria-hidden className="size-3.5" />
                {flash}
              </>
            ) : null}
          </span>
          {flash ? null : (
            <>
              <span className="flex items-center gap-1.5">
                <Kbd aria-label="Up">
                  <ArrowUp aria-hidden />
                </Kbd>
                <Kbd aria-label="Down">
                  <ArrowDown aria-hidden />
                </Kbd>{" "}
                move
              </span>
              <span className="flex items-center gap-1.5">
                <Kbd aria-label="Enter">
                  <CornerDownLeft aria-hidden />
                </Kbd>{" "}
                open
              </span>
              {highlightedRow?.install ? (
                <span className="flex items-center gap-1.5">
                  <Kbd>{mod === "⌘" ? "⌘C" : "Ctrl C"}</Kbd> copy install
                </span>
              ) : null}
              <span className="ms-auto flex items-center gap-1.5">
                <Kbd>Esc</Kbd> close
              </span>
            </>
          )}
        </div>
      </Command>
    </CommandDialog>
  );
}
