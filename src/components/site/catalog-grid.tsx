"use client";

import { ArrowRight, Search, SearchX, X } from "lucide-react";
import Link from "next/link";
import { parseAsString, useQueryStates } from "nuqs";
import { type PointerEvent as ReactPointerEvent, type ReactNode, Suspense, useRef, useState } from "react";
import { FavoriteButton } from "@/components/favorites/favorite-button";
import { type CatalogEntry, slugOf } from "@/lib/catalog";
import { backgroundGroups, families, textGroups } from "@/lib/families";
import { Button } from "@/registry/perception/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/registry/perception/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/registry/perception/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/registry/perception/ui/toggle-group";
import { cn } from "@/registry/perception/lib/utils";
import { SKETCHES } from "./sketches";
import { TEXT_PREVIEWS } from "./text-previews";

const ALL = "all";
type Group = { name: string; slugs: string[] };
const groupOf = (entry: CatalogEntry, groups: Group[] = [...backgroundGroups, ...families, ...textGroups]) => groups.find((group) => group.slugs.includes(slugOf(entry)))?.name;

const pointerSlugs = textGroups.find((group) => group.name === "Pointer")!.slugs;

const matches = (entry: CatalogEntry, query: string) =>
  `${entry.title} ${entry.description}`.toLowerCase().includes(query.trim().toLowerCase());

// Tilt: the sheet leans back at rest and stands up while the card is pointed at or focused.
// Hover only exists on real pointers (Tailwind's hover: is gated), so touch keeps the lean.
// 420ms in, 300ms out; reduced motion keeps it upright and still.
const sheet = [
  "flex items-center justify-center rounded-xl bg-(--sk-stage) p-5",
  "shadow-[0_0_0_1px_var(--sk-edge),0_6px_14px_-8px_oklch(0_0_0/0.2)]",
  "[transform:rotateX(19deg)_rotateZ(-4.75deg)_translateY(4px)]",
  "transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
  "group-hover/card:[transform:rotateX(0deg)_rotateZ(0deg)_translateY(-4px)] group-hover/card:duration-[420ms]",
  "group-hover/card:shadow-[0_0_0_1px_var(--sk-edge),0_18px_36px_-14px_oklch(0_0_0/0.28)]",
  "group-has-[:focus-visible]/card:[transform:rotateX(0deg)_rotateZ(0deg)_translateY(-4px)] group-has-[:focus-visible]/card:duration-[420ms]",
  "motion-reduce:[transform:none] motion-reduce:transition-none",
].join(" ");

/**
 * One gallery card. `action` is a small button in the top-right corner, above the card's link.
 * `tagged` shows the card's family; a gallery of a single family leaves it off.
 */
export function CatalogCard({ entry, action, tagged = true }: { entry: CatalogEntry; action?: ReactNode; tagged?: boolean }) {
  const Sketch = SKETCHES[slugOf(entry)];
  // A text component shows itself, live, and plays again when the card is pointed at or focused;
  // a pointer text instead answers the pointer, which the card hands on to it.
  const Preview = TEXT_PREVIEWS[slugOf(entry)];
  const [replay, setReplay] = useState(0);
  const family = tagged ? groupOf(entry) : undefined;
  const previewSheet = useRef<HTMLDivElement>(null);
  // The link covers the card, so a pointer text can't feel the pointer itself: the card hands a
  // mouse or pen on to it, with the same coordinates. The copies don't bubble, so they can't
  // come back up into the card's own handlers.
  const relay = Preview && pointerSlugs.includes(slugOf(entry))
    ? (event: ReactPointerEvent) => {
        const target = previewSheet.current?.firstElementChild;
        if (!target || event.pointerType === "touch") return;
        target.dispatchEvent(new PointerEvent(event.type, { clientX: event.clientX, clientY: event.clientY, pointerType: event.pointerType }));
      }
    : undefined;
  return (
    <li
      onPointerEnter={relay}
      onPointerMove={relay}
      onPointerLeave={relay}
      className="group/card relative isolate flex flex-col overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_oklch(0_0_0/0.07),0_1px_2px_oklch(0_0_0/0.04)] transition-shadow duration-150 ease-out hover:shadow-[0_0_0_1px_oklch(0_0_0/0.12),0_12px_32px_-16px_oklch(0_0_0/0.22)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.07)] dark:hover:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.14)]">
      <div
        data-slot="sketch"
        aria-hidden="true"
        className="pointer-events-none relative flex h-54 items-center justify-center bg-[radial-gradient(circle_at_center,var(--sk-dot)_1px,transparent_1.2px)] bg-size-[16px_16px] bg-center select-none [perspective:900px]"
      >
        <div className="absolute inset-x-4 top-3.5 flex items-center justify-end">
          {family ? (
            <span
              data-slot="family-chip"
              className={cn(
                "rounded-full bg-foreground/[0.06] px-2 py-0.5 font-mono text-[10px] tracking-[0.06em] text-muted-foreground uppercase shadow-[inset_0_0_0_1px_var(--border)]",
                // Slides aside to make room for the corner button as it appears.
                action &&
                  "transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover/card:-translate-x-[22px] group-has-[:focus-visible]/card:-translate-x-[22px] pointer-coarse:-translate-x-[22px] motion-reduce:transition-none",
              )}
            >
              {family}
            </span>
          ) : null}
        </div>
        {Preview ? (
          <div ref={previewSheet} className={cn(sheet, "max-w-[calc(100%-2rem)] overflow-clip")}>
            <Preview replay={replay} />
          </div>
        ) : Sketch ? (
          <div className={sheet}>
            <Sketch />
          </div>
        ) : null}
      </div>
      <div className="flex flex-col gap-1 px-5 pt-3.5 pb-5">
        {/* The link covers the whole card; its name is the title. */}
        <Link
          href={entry.url}
          onPointerEnter={Preview ? () => setReplay((r) => r + 1) : undefined}
          onFocus={Preview ? () => setReplay((r) => r + 1) : undefined}
          className="flex items-center justify-between gap-2 font-medium outline-none after:absolute after:inset-0 after:rounded-[inherit] after:outline-1 after:-outline-offset-1 after:outline-transparent after:transition-[outline-color,box-shadow] after:duration-150 focus-visible:after:outline-ring focus-visible:after:ring-2 focus-visible:after:ring-ring/20"
        >
          {entry.title}
          <ArrowRight
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground opacity-0 transition-[opacity,translate] duration-150 ease-out group-hover/card:translate-x-0.5 group-hover/card:opacity-100 group-has-[:focus-visible]/card:opacity-100 motion-reduce:transition-none"
          />
        </Link>
        {entry.description ? <p className="line-clamp-2 text-sm text-pretty text-muted-foreground">{entry.description}</p> : null}
      </div>
      {action ? (
        // After the title in the DOM, so the title is the card's first stop. Touch has no hover, so it
        // stays shown there. Centered on the chip row (23.5px down), icon at the chip's 16px inset.
        <div
          data-slot="card-action"
          className="absolute end-[11px] top-[11.5px] z-10 opacity-0 transition-opacity duration-150 ease-out group-hover/card:opacity-100 group-has-[:focus-visible]/card:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none"
        >
          {action}
        </div>
      ) : null}
    </li>
  );
}

type GridProps = {
  entries: CatalogEntry[];
  groups?: Group[];
  searchLabel?: string;
  /** Puts a heart on each card that saves it to favorites. */
  favorites?: boolean;
};

/** What a gallery's address holds: `?q=glass&category=cursor-trails`. Each is left out while it's empty. */
const filterParsers = { q: parseAsString.withDefault(""), category: parseAsString.withDefault("") };
type Filter = { q: string; category: string };

/** A group's name as the address spells it. */
const categoryOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/**
 * A grid of docs pages, each a card with a sketch, its name and description. With `searchLabel`, a
 * field filters it; when the pages belong to `groups` (families by default), chips filter by group too.
 * Both live in the address, so a filtered gallery can be linked to and survives a reload.
 */
export function CatalogGrid(props: GridProps) {
  return (
    // The address is unknown while the page is built, so the HTML holds every card. When the address
    // has a filter, filterScript keeps them unseen until the filtered grid takes their place.
    <Suspense
      fallback={
        <div className="in-data-gallery-filtered:invisible">
          <FilteredGrid {...props} filter={{ q: "", category: "" }} onFilter={() => {}} />
        </div>
      }
    >
      <AddressedGrid {...props} />
    </Suspense>
  );
}

function AddressedGrid(props: GridProps) {
  const [filter, setFilter] = useQueryStates(filterParsers);
  return <FilteredGrid {...props} filter={filter} onFilter={setFilter} />;
}

function FilteredGrid({
  entries,
  groups = families,
  searchLabel,
  favorites = false,
  filter,
  onFilter,
}: GridProps & { filter: Filter; onFilter: (change: Partial<Filter>) => void }) {
  const field = useRef<HTMLInputElement>(null);

  const items = entries.map((entry) => ({ entry, family: groupOf(entry, groups) }));
  const present = groups.map((group) => group.name).filter((name) => items.some((item) => item.family === name));
  // A gallery of one family, like Charts or Orbs, needs no chips: its title already says it.
  const single = present.length === 1 && items.every((item) => item.family === present[0]);
  const chips = single ? [] : present;
  // An address can ask for anything. What this gallery has no control for is ignored, so nothing is
  // ever filtered without a way to undo it.
  const query = searchLabel ? filter.q : "";
  const family = chips.find((name) => categoryOf(name) === categoryOf(filter.category)) ?? ALL;
  const shown = items.filter(
    (item) => (family === ALL || item.family === family) && (!query.trim() || matches(item.entry, query)),
  );
  const filtered = shown.length !== entries.length;

  return (
    <div className="flex flex-col gap-6">
      {searchLabel || chips.length ? (
        <div className="flex flex-col gap-4">
          {searchLabel ? (
            <div className="flex items-center justify-between gap-4">
              <InputGroup className="w-full max-w-sm">
                <InputGroupAddon>
                  <Search aria-hidden />
                </InputGroupAddon>
                <InputGroupInput
                  ref={field}
                  type="search"
                  aria-label={searchLabel}
                  placeholder={searchLabel}
                  value={query}
                  onChange={(event) => onFilter({ q: event.target.value })}
                  spellCheck={false}
                  autoComplete="off"
                />
                {query ? (
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="icon-xs"
                      aria-label="Clear search"
                      onClick={() => {
                        onFilter({ q: "" });
                        field.current?.focus();
                      }}
                    >
                      <X aria-hidden />
                    </InputGroupButton>
                  </InputGroupAddon>
                ) : null}
              </InputGroup>
              {/* Seen, the grid says it; heard, nothing else would. */}
              <p aria-live="polite" className="sr-only">
                {filtered ? `${shown.length} of ${entries.length}` : null}
              </p>
            </div>
          ) : null}
          {chips.length ? (
            <ToggleGroup
              aria-label="Filter by family"
              variant="outline"
              size="sm"
              value={[family]}
              onValueChange={([next = ALL]: string[]) => onFilter({ category: next === ALL ? "" : categoryOf(next) })}
              className="flex flex-wrap gap-2"
            >
              {[ALL, ...chips].map((name) => (
                <ToggleGroupItem key={name} value={name} className="rounded-full px-3">
                  {name === ALL ? "All" : name}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          ) : null}
        </div>
      ) : null}
      {shown.length ? (
        <ul className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {shown.map((item) => (
            <CatalogCard
              key={item.entry.url}
              entry={item.entry}
              tagged={!single}
              action={
                favorites ? <FavoriteButton slug={slugOf(item.entry)} title={item.entry.title} variant="ghost" size="icon-xs" /> : undefined
              }
            />
          ))}
        </ul>
      ) : (
        <Empty className="rounded-2xl border border-dashed border-border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX aria-hidden />
            </EmptyMedia>
            <EmptyTitle>Nothing matches &quot;{query.trim()}&quot;</EmptyTitle>
            <EmptyDescription>Try a shorter word, or the kind of thing you need, like &quot;menu&quot; or &quot;date&quot;.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant="outline"
              onClick={() => {
                onFilter({ q: "", category: "" });
                field.current?.focus();
              }}
            >
              Clear search
            </Button>
          </EmptyContent>
        </Empty>
      )}
    </div>
  );
}
