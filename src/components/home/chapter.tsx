import type { ReactNode } from "react";

/** One chapter, numbered when `n` is given: its title stays in view on wide screens while the thing to try scrolls beside it. */
export function Chapter({ id, n, title, lead, children }: { id: string; n?: string; title: string; lead: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-border">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-6 py-24 sm:py-32 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="flex flex-col gap-5 lg:sticky lg:top-32 lg:self-start">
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
