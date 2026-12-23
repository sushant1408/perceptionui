import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { collectionsOf } from "@/lib/collections";
import { cn } from "@/registry/perception/lib/utils";
import { SKETCHES } from "./sketches";

type Collections = ReturnType<typeof collectionsOf>;

// Each card is a stack of sheets: they lie nearly flush at rest and fan out while the card is
// pointed at or focused. 420ms out, 300ms back, like the gallery cards; reduced motion keeps them still.
const sheet =
  "rounded-xl bg-(--sk-stage) shadow-[0_0_0_1px_var(--sk-edge),0_6px_14px_-8px_oklch(0_0_0/0.2)] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover/card:duration-[420ms] group-has-[:focus-visible]/card:duration-[420ms] motion-reduce:transition-none";
const under = [
  "-rotate-3 group-hover/card:-translate-x-3 group-hover/card:-rotate-[9deg] group-has-[:focus-visible]/card:-translate-x-3 group-has-[:focus-visible]/card:-rotate-[9deg] motion-reduce:!translate-x-0 motion-reduce:!-rotate-3",
  "rotate-2 group-hover/card:translate-x-3 group-hover/card:rotate-[7deg] group-has-[:focus-visible]/card:translate-x-3 group-has-[:focus-visible]/card:rotate-[7deg] motion-reduce:!translate-x-0 motion-reduce:!rotate-2",
];

/** Two letters, for the collection whose components draw words. */
const Letters = () => (
  <div className="flex h-20 w-32 items-center justify-center text-5xl font-semibold tracking-[-0.05em] text-(--sk-2)">
    A
    <span className="text-(--sk-3) transition-colors duration-200 ease-out group-hover/card:text-primary group-has-[:focus-visible]/card:text-primary">a</span>
  </div>
);

/** One card per collection, each a link to its gallery. The rows stretch to fill the width, whatever the number. */
export function CollectionCards({ collections }: { collections: Collections }) {
  return (
    <ul className="flex flex-wrap gap-4">
      {collections.map(({ title, href, line, sketch, count }) => {
        const Sketch = sketch === "text" ? Letters : SKETCHES[sketch];
        return (
          <li
            key={href}
            className="group/card relative isolate flex min-w-0 grow basis-full items-center overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_oklch(0_0_0/0.07),0_1px_2px_oklch(0_0_0/0.04)] transition-shadow duration-150 ease-out hover:shadow-[0_0_0_1px_oklch(0_0_0/0.12),0_12px_32px_-16px_oklch(0_0_0/0.22)] sm:basis-[180px] sm:flex-col sm:items-stretch dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.07)] dark:hover:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.14)]"
          >
            <div
              data-slot="sketch"
              aria-hidden="true"
              className="pointer-events-none flex h-28 w-32 shrink-0 items-center justify-center bg-[radial-gradient(circle_at_center,var(--sk-dot)_1px,transparent_1.2px)] bg-size-[16px_16px] bg-center select-none sm:h-40 sm:w-auto"
            >
              {/* One size for every stack, so the cards line up whatever they draw. */}
              <div className="relative h-32 w-48 shrink-0 scale-[0.52] sm:scale-[0.7]">
                {under.map((turn) => (
                  <div key={turn} className={cn(sheet, "absolute inset-0", turn)} />
                ))}
                <div className={cn(sheet, "absolute inset-0 flex items-center justify-center group-hover/card:-translate-y-1 group-has-[:focus-visible]/card:-translate-y-1 motion-reduce:!translate-y-0")}>
                  <Sketch />
                </div>
              </div>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1 py-3 pe-4 sm:px-4 sm:pt-3 sm:pb-4">
              {/* The link covers the whole card; its name is the title and the count. */}
              <Link
                href={href}
                className="flex items-center gap-2 font-medium outline-none after:absolute after:inset-0 after:rounded-[inherit] after:outline-1 after:-outline-offset-1 after:outline-transparent after:transition-[outline-color,box-shadow] after:duration-150 focus-visible:after:outline-ring focus-visible:after:ring-2 focus-visible:after:ring-ring/20"
              >
                <span className="whitespace-nowrap">{title}</span>
                <span className="font-mono text-xs font-normal text-muted-foreground tabular-nums">{count}</span>
                {/* In the corner, so its place beside the title isn't held while it's hidden. */}
                <ArrowRight
                  aria-hidden
                  className="absolute end-4 top-4 size-4 text-muted-foreground opacity-0 transition-[opacity,translate] duration-150 ease-out group-hover/card:translate-x-0.5 group-hover/card:opacity-100 group-has-[:focus-visible]/card:opacity-100 motion-reduce:transition-none"
                />
              </Link>
              <p className="text-sm text-pretty text-muted-foreground">{line}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** The end of a gallery page: a way on to every other collection. */
export function Explore({ collections, current }: { collections: Collections; current: string }) {
  return (
    <section aria-labelledby="explore-title" className="flex flex-col gap-6 border-t border-border pt-12">
      <h2 id="explore-title" className="text-2xl font-semibold tracking-[-0.03em]">
        Explore more
      </h2>
      <CollectionCards collections={collections.filter(({ href }) => href !== current)} />
    </section>
  );
}
