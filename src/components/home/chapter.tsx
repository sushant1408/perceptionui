import type { ReactNode } from "react";
import { cn } from "@/registry/perception/lib/utils";

/**
 * One chapter, numbered when `n` is given: its title stays in view on wide screens while the thing to
 * try scrolls beside it. A `wide` one puts its title and lead above instead, and gives the content the full width.
 */
export function Chapter({ id, n, title, lead, wide = false, children }: { id: string; n?: string; title: string; lead: ReactNode; wide?: boolean; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-border">
      <div className={cn("mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-6 py-24 sm:py-32", !wide && "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16")}>
        <div className={cn("flex flex-col gap-5", wide ? "lg:grid lg:grid-cols-2 lg:items-end lg:gap-x-16 lg:*:first:col-span-full" : "lg:sticky lg:top-32 lg:self-start")}>
          {n ? <span className="font-mono text-sm text-brand tabular-nums">{n}</span> : null}
          <h2 id={`${id}-title`} className="text-4xl leading-[1.05] font-semibold tracking-[-0.04em] text-balance sm:text-5xl">
            {title}
          </h2>
          <p className="max-w-[46ch] text-lg leading-relaxed text-pretty text-muted-foreground">{lead}</p>
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
