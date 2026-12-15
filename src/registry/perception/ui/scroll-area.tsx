"use client";

import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { cn } from "@/registry/perception/lib/utils";

type ClassName<State> = string | ((state: State) => string | undefined) | undefined;

/** Merges our classes with a string className, or with what a className function returns. */
function merge<State>(base: string, className: ClassName<State>) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className);
}

/**
 * A box that scrolls its content behind a thin, always-visible scrollbar. Give it a size, and an
 * `aria-label` (or `aria-labelledby`) to name the region for screen readers. The viewport joins the
 * tab order only when there is something to scroll, so keyboard users can scroll it with the arrow keys.
 */
function ScrollArea({
  className,
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: BaseScrollArea.Root.Props) {
  const labelled = ariaLabel !== undefined || ariaLabelledBy !== undefined;
  return (
    <BaseScrollArea.Root data-slot="scroll-area" className={merge("relative overflow-hidden", className)} {...props}>
      <BaseScrollArea.Viewport
        data-slot="scroll-area-viewport"
        role={labelled ? "region" : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        // The viewport fills a box that clips, so its focus glow is drawn inside the edge.
        className="size-full rounded-[inherit] transition-[outline-color,box-shadow] duration-150 ease-out outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 focus-visible:ring-inset"
      >
        {children}
      </BaseScrollArea.Viewport>
      <ScrollBar />
      <BaseScrollArea.Corner />
    </BaseScrollArea.Root>
  );
}

/** A scrollbar. `ScrollArea` brings a vertical one; add `<ScrollBar orientation="horizontal" />` for sideways content. */
function ScrollBar({ orientation = "vertical", className, ...props }: BaseScrollArea.Scrollbar.Props) {
  return (
    <BaseScrollArea.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={merge(
        cn(
          "flex touch-none p-px select-none",
          orientation === "vertical" ? "h-full w-2.5 border-l border-l-transparent" : "h-2.5 flex-col border-t border-t-transparent",
        ),
        className,
      )}
      {...props}
    >
      <BaseScrollArea.Thumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-full bg-border transition-colors duration-150 ease-out hover:bg-muted-foreground/50 data-scrolling:bg-muted-foreground/50"
      />
    </BaseScrollArea.Scrollbar>
  );
}

export { ScrollArea, ScrollBar };
