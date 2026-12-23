"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Collection } from "@/lib/collections";
import { cn } from "@/registry/perception/lib/utils";
import { WALLS, type Shot } from "./wall-shots";

/** Rows of two that swap which side is wide, in fifths. An odd last tile takes the row, so any number fills the grid. */
export function spans(count: number): (2 | 3 | 5)[] {
  return Array.from({ length: count }, (_, i) => (i === count - 1 && i % 2 === 0 ? 5 : i % 4 === 0 || i % 4 === 3 ? 3 : 2));
}

const layout = {
  2: { tile: "lg:col-span-2", columns: 3 },
  3: { tile: "lg:col-span-3", columns: 5 },
  5: { tile: "lg:col-span-5", columns: 7 },
};

/** Screenshots from `start` on, going round again until they stand four times as tall as they're wide, which covers a tile. `corner` ones are cropped to 4:3. */
export function column(shots: Shot[], start: number, corner = false): Shot[] {
  const picked: Shot[] = [];
  for (let i = start, tall = 0; tall < 4; i++) {
    const shot = shots[i % shots.length];
    picked.push(shot);
    tall += corner ? 3 / 4 : shot.dark.height / shot.dark.width;
  }
  return picked;
}

function Column({ shots, corner }: { shots: Shot[]; corner: boolean }) {
  const image = cn("h-auto w-full", corner && "origin-top-left scale-[2.6]");
  const width = corner ? 480 : 240;
  return shots.map(({ dark, light }, i) => (
    <div key={i} className={cn("mb-3 overflow-hidden rounded-lg bg-card shadow-[0_0_0_1px_var(--border)]", corner && "aspect-[4/3]")}>
      {/* CSS picks the theme's, so the server's HTML is already right, and the hidden one is never downloaded. */}
      <Image src={dark} alt="" width={width} className={cn(image, "not-dark:hidden", corner && "brightness-150")} />
      <Image src={light} alt="" width={width} className={cn(image, "dark:hidden", corner && "brightness-90 contrast-150")} />
    </div>
  ));
}

/** One tile per collection: a tilted wall of its real components, in the page's theme. */
export function CollectionWall({ collections }: { collections: Collection[] }) {
  const sizes = spans(collections.length);
  return (
    <ul data-slot="collection-wall" className="grid grid-cols-1 gap-4 lg:grid-cols-5">
      {collections.map(({ title, href, line }, i) => {
        const { tile, columns } = layout[sizes[i]];
        // The middle of every background's screenshot is the same headline, so its corner stands for it.
        const corner = href === "/backgrounds";
        return (
          <li key={href} data-collection={href} className={cn("group/card relative isolate h-64 min-w-0 overflow-hidden rounded-[20px] bg-(--tile) [--tile:var(--muted)] lg:h-80 dark:[--tile:var(--background)]", tile)}>
            <div aria-hidden className="pointer-events-none absolute -inset-x-8 -inset-y-24 -z-20 flex scale-[1.12] -rotate-12 gap-3 select-none">
              {Array.from({ length: columns }, (_, c) => {
                const shots = column(WALLS[href], c * 2, corner);
                return (
                  // Two copies, so moving up by half lands on the same picture. The delay staggers where each column rests.
                  <div
                    key={c}
                    style={{ animationDelay: `${c * -7}s` }}
                    className={cn(
                      "flex h-max min-w-0 flex-1 animate-[wall-drift_60s_linear_infinite] flex-col [animation-play-state:paused] group-hover/card:[animation-play-state:running] group-has-[:focus-visible]/card:[animation-play-state:running] even:[animation-direction:reverse] motion-reduce:animate-none",
                      c > 2 && "max-sm:hidden",
                    )}
                  >
                    <Column shots={shots} corner={corner} />
                    <Column shots={shots} corner={corner} />
                  </div>
                );
              })}
            </div>
            <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_top,var(--tile)_6%,color-mix(in_oklab,var(--tile)_86%,transparent)_26%,color-mix(in_oklab,var(--tile)_34%,transparent)_52%,transparent_78%)]" />
            <div className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_var(--border)] transition-shadow duration-150 ease-out group-hover/card:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_20%,transparent)]" />
            <div className="flex h-full flex-col justify-end gap-0.5 ps-6 pe-14 pb-5">
              <h3 className="text-2xl font-medium tracking-[-0.03em]">
                {/* The link covers the whole tile; its name is the title. */}
                <Link
                  href={href}
                  className="outline-none after:absolute after:inset-0 after:rounded-[20px] after:outline-1 after:-outline-offset-1 after:outline-transparent after:transition-[outline-color,box-shadow] after:duration-150 focus-visible:after:outline-ring focus-visible:after:ring-2 focus-visible:after:ring-ring/20"
                >
                  {title}
                </Link>
              </h3>
              <p className="text-sm text-pretty text-muted-foreground">{line}</p>
            </div>
            <ArrowRight
              aria-hidden
              className="pointer-events-none absolute end-5 bottom-6 size-4 text-muted-foreground opacity-0 transition-[opacity,translate] duration-150 ease-out group-hover/card:translate-x-0.5 group-hover/card:opacity-100 group-has-[:focus-visible]/card:opacity-100 motion-reduce:transition-none"
            />
          </li>
        );
      })}
    </ul>
  );
}
