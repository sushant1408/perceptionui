"use client";

import type { ReactNode } from "react";
import { type Manager, toManager } from "@/components/docs/package-manager";
import { SKETCHES } from "@/components/site/sketches";
import { TEXT_PREVIEWS } from "@/components/site/text-previews";
import { textGroups } from "@/lib/families";
import type { SearchEntry } from "@/lib/search-entries";
import type { Highlight } from "./site-search";

// Pointer and Scroll previews need a pointer or page scroll, so in the panel they rest as plain text.
const resting = new Set(textGroups.filter((group) => group.name === "Pointer" || group.name === "Scroll").flatMap((group) => group.slugs));

const look = "text-xl font-semibold tracking-[-0.02em] whitespace-nowrap";

function Stage({ entry }: { entry: SearchEntry }) {
  const Sketch = SKETCHES[entry.slug];
  const Preview = TEXT_PREVIEWS[entry.slug];
  let shown: ReactNode = null;
  if (entry.section === "text") shown = resting.has(entry.slug) || !Preview ? <span className={look}>Refuse to be boring.</span> : <Preview key={entry.slug} replay={0} />;
  else if (Sketch) shown = <Sketch />;
  if (!shown) return null;
  return (
    <div className="flex h-44 shrink-0 items-center justify-center rounded-xl bg-[radial-gradient(circle_at_center,var(--sk-dot)_1px,transparent_1.2px)] bg-size-[16px_16px] bg-center select-none">
      <div
        data-sketch-play=""
        data-slot="search-stage"
        className="flex max-w-[calc(100%-2rem)] items-center justify-center overflow-clip rounded-xl bg-(--sk-stage) p-5 shadow-[0_0_0_1px_var(--sk-edge),0_18px_36px_-14px_oklch(0_0_0/0.28)]"
      >
        {shown}
      </div>
    </div>
  );
}

function Details({ title, family, children }: { title: string; family?: string | null; children?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <p className="truncate font-medium">{title}</p>
        {family ? (
          <span className="shrink-0 rounded-full bg-foreground/[0.06] px-2 py-0.5 font-mono text-[10px] tracking-[0.06em] text-muted-foreground uppercase shadow-[inset_0_0_0_1px_var(--border)]">
            {family}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

const muted = "text-sm text-pretty text-muted-foreground";

/** More about the highlighted row, beside the search list. Visual only: each row says the same to a screen reader. */
export function SearchPanel({ highlight, manager }: { highlight: Highlight; manager: Manager }) {
  let content: ReactNode = null;
  if (highlight?.kind === "page") {
    const { entry } = highlight;
    content = (
      <>
        <Stage entry={entry} />
        <Details title={entry.title} family={entry.family}>
          <p className={muted}>{entry.description}</p>
          {entry.install ? (
            <code className="mt-1 rounded-lg bg-muted px-2.5 py-2 font-mono text-xs break-all text-muted-foreground">
              {toManager(entry.install, manager)}
            </code>
          ) : null}
        </Details>
      </>
    );
  } else if (highlight?.kind === "section") {
    const { row } = highlight;
    content = (
      <Details title={row.title}>
        {row.page ? <p className={muted}>In {row.page.title}</p> : null}
      </Details>
    );
  } else if (highlight?.kind === "action") {
    content = (
      <Details title={highlight.action.label}>
        <p className={muted}>{highlight.action.hint}</p>
      </Details>
    );
  }
  return (
    <div aria-hidden="true" data-slot="search-panel" className="flex h-full min-w-0 flex-col gap-4 overflow-hidden p-4">
      {content}
    </div>
  );
}
