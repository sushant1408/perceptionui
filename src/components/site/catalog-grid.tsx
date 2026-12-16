"use client";

import { ArrowRight, Search, SearchX } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import type { CatalogEntry } from "@/lib/catalog";
import { Button } from "@/registry/perception/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/registry/perception/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/perception/ui/input-group";

const matches = (entry: CatalogEntry, query: string) =>
  `${entry.title} ${entry.description}`.toLowerCase().includes(query.trim().toLowerCase());

/** A grid of docs pages, each a tile with its name and description. With `searchLabel`, a field filters it. */
export function CatalogGrid({ entries, searchLabel }: { entries: CatalogEntry[]; searchLabel?: string }) {
  const [query, setQuery] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const shown = query.trim() ? entries.filter((entry) => matches(entry, query)) : entries;
  return (
    <div className="flex flex-col gap-6">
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
              onChange={(event) => setQuery(event.target.value)}
              spellCheck={false}
              autoComplete="off"
            />
          </InputGroup>
          <p aria-live="polite" className="shrink-0 text-sm text-muted-foreground tabular-nums">
            {shown.length === entries.length ? `${entries.length} in all` : `${shown.length} of ${entries.length}`}
          </p>
        </div>
      ) : null}
      {shown.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((entry) => (
            <li key={entry.url} className="flex">
              <Link
                href={entry.url}
                className="group flex flex-1 flex-col gap-1.5 rounded-xl bg-card p-4 shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_1px_2px_oklch(0_0_0/0.04)] outline-1 -outline-offset-1 outline-transparent transition-[background-color,box-shadow,outline-color] duration-150 ease-out hover:bg-accent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.08)]"
              >
                <span className="flex items-center justify-between gap-2 font-medium">
                  {entry.title}
                  <ArrowRight
                    aria-hidden
                    className="size-4 shrink-0 text-muted-foreground opacity-0 transition-[opacity,translate] duration-150 ease-out group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
                  />
                </span>
                {entry.description ? <span className="line-clamp-2 text-sm text-pretty text-muted-foreground">{entry.description}</span> : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty className="rounded-xl border border-dashed border-border">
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
                setQuery("");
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
