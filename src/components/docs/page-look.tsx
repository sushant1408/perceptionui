"use client";

import { SKETCHES } from "@/components/site/sketches";
import { TEXT_PREVIEWS } from "@/components/site/text-previews";

/** What a page's component looks like, on a card: itself for a text animation, its gallery drawing for the rest. Nothing for a guide. */
export function PageLook({ slug }: { slug: string }) {
  const Live = TEXT_PREVIEWS[slug];
  const Sketch = SKETCHES[slug];
  if (!Live && !Sketch) return null;
  return (
    <div
      data-slot="sketch"
      className="flex h-52 w-72 animate-fd-fade-in items-center justify-center overflow-hidden rounded-2xl bg-popover bg-[radial-gradient(circle_at_center,var(--sk-dot)_1px,transparent_1.2px)] bg-size-[16px_16px] bg-center text-foreground shadow-[0_0_0_1px_var(--border),0_24px_48px_-16px_oklch(0_0_0/0.5)]"
    >
      {Live ? <Live replay={0} /> : <Sketch />}
    </div>
  );
}
