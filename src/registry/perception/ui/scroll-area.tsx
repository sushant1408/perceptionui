"use client";

import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { cn } from "@/registry/perception/lib/utils";

type ClassName<State> = string | ((state: State) => string | undefined) | undefined;

/** Merges our classes with a string className, or with what a className function returns. */
function merge<State>(base: string, className: ClassName<State>) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className);
}

export interface ScrollAreaOwnProps {
  /**
   * Which edges dissolve where there is more to scroll: top and bottom, start and end, or none.
   * Needs the `perceptionui` utilities; browsers without scroll-driven animations show no fade.
   * @remarks `"vertical" | "horizontal" | "none"`
   * @defaultValue "vertical"
   */
  fade?: "vertical" | "horizontal" | "none";
}

type ScrollAreaProps = ScrollAreaOwnProps & BaseScrollArea.Root.Props;

const fades = { vertical: "scroll-fade", horizontal: "scroll-fade-x", none: "" };

/** The root draws the viewport's focus ring, outside the fade, so the ring never dissolves at the edges. */
const focusRing =
  "transition-[outline-color,box-shadow] duration-150 ease-out outline-1 -outline-offset-1 outline-transparent has-[[data-slot=scroll-area-viewport]:focus-visible]:outline-ring has-[[data-slot=scroll-area-viewport]:focus-visible]:ring-2 has-[[data-slot=scroll-area-viewport]:focus-visible]:ring-ring/20";

/**
 * A box that scrolls its content behind a thin, always-visible scrollbar, its edges fading where there
 * is more to scroll. Give it a size, and an `aria-label` (or `aria-labelledby`) to name the region for
 * screen readers. The viewport joins the tab order only when there is something to scroll, so keyboard
 * users can scroll it with the arrow keys.
 */
function ScrollArea({
  fade = "vertical",
  className,
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: ScrollAreaProps) {
  const labelled = ariaLabel !== undefined || ariaLabelledBy !== undefined;
  return (
    <BaseScrollArea.Root
      data-slot="scroll-area"
      className={merge(cn("relative overflow-hidden", focusRing), className)}
      {...props}
    >
      <BaseScrollArea.Viewport
        data-slot="scroll-area-viewport"
        role={labelled ? "region" : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className={cn("size-full rounded-[inherit] outline-none", fades[fade])}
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
