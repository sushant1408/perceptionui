"use client";

import Link from "next/link";
import { useState } from "react";
import type { CatalogEntry } from "@/lib/catalog";
import { groupEntries } from "@/lib/families";

/** Every component by family, names set large. Pointing at or focusing one shows what it does. */
export function CollectionIndex({ entries }: { entries: CatalogEntry[] }) {
  const groups = groupEntries(entries);
  const [hovered, setHovered] = useState<CatalogEntry | null>(null);
  return (
    <div className="flex flex-col gap-10">
      {groups.map((group) => (
        <div key={group.name} className="flex flex-col gap-3">
          <h3 className="flex items-baseline gap-3 text-sm font-medium">
            {group.name}
            <span className="font-mono text-xs text-muted-foreground tabular-nums">{group.entries.length}</span>
          </h3>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {group.entries.map((entry) => (
              <li key={entry.url}>
                <Link
                  href={entry.url}
                  onPointerEnter={() => setHovered(entry)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setHovered(entry)}
                  onBlur={() => setHovered(null)}
                  className="rounded-sm text-2xl font-medium tracking-[-0.03em] text-muted-foreground/70 outline-1 -outline-offset-1 outline-transparent transition-[color,outline-color,box-shadow] duration-150 ease-out hover:text-foreground focus-visible:text-foreground focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20"
                >
                  {entry.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p aria-hidden className="sticky bottom-6 min-h-12 rounded-xl bg-card/90 px-4 py-3 text-sm text-muted-foreground backdrop-blur inset-ring inset-ring-foreground/10">
        {hovered ? (
          <>
            <span className="font-medium text-foreground">{hovered.title}.</span> {hovered.description}
          </>
        ) : (
          "Point at any name to read what it does."
        )}
      </p>
    </div>
  );
}
