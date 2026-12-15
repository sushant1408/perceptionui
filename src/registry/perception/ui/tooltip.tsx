"use client";

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { cn } from "@/registry/perception/lib/utils";

/**
 * Wrap the app once. The first tooltip waits 500ms so a passing cursor doesn't fire it; once one is
 * open, its neighbors open at once.
 */
function TooltipProvider({ delay = 500, ...props }: BaseTooltip.Provider.Props) {
  return <BaseTooltip.Provider delay={delay} {...props} />;
}

function Tooltip(props: BaseTooltip.Root.Props) {
  return <BaseTooltip.Root {...props} />;
}

/** The element the tooltip describes. Pass a Button to `render` so it stays a real button. */
function TooltipTrigger(props: BaseTooltip.Trigger.Props) {
  return <BaseTooltip.Trigger data-slot="tooltip-trigger" {...props} />;
}

export interface TooltipContentOwnProps {
  /**
   * Which side of the trigger it opens on. It flips when there isn't room.
   * @remarks `"top" | "right" | "bottom" | "left"`
   * @defaultValue "top"
   */
  side?: BaseTooltip.Positioner.Props["side"];
  /**
   * Distance from the trigger, in pixels. With the arrow, it sits inside this gap.
   * @defaultValue 6, or 8 with the arrow
   */
  sideOffset?: number;
  /**
   * How it lines up with the trigger along that side.
   * @remarks `"start" | "center" | "end"`
   * @defaultValue "center"
   */
  align?: BaseTooltip.Positioner.Props["align"];
  /**
   * Show a small arrow pointing at the trigger.
   * @defaultValue false
   */
  arrow?: boolean;
}

/** The hint itself: a small inverted label that fades in, with an optional arrow toward its trigger. */
function TooltipContent({
  side = "top",
  arrow = false,
  sideOffset = arrow ? 8 : 6,
  align = "center",
  className,
  children,
  ...props
}: TooltipContentOwnProps & BaseTooltip.Popup.Props) {
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner side={side} sideOffset={sideOffset} align={align} className="z-50">
        <BaseTooltip.Popup
          data-slot="tooltip-content"
          className={(state) =>
            cn(
              "isolate flex max-w-64 items-center gap-1.5 rounded-md bg-foreground px-2 py-1 text-xs text-balance text-background shadow-sm transition-opacity duration-120 ease-out data-ending-style:opacity-0 data-instant:transition-none data-starting-style:opacity-0 [&_[data-slot=kbd]]:bg-background/15 [&_[data-slot=kbd]]:text-background",
              typeof className === "function" ? className(state) : className,
            )
          }
          {...props}
        >
          {children}
          {/*
           * A square turned 45 degrees, half of it outside the label, so a 4px point shows on the
           * trigger's side. It sits behind the label's content, so the inner half never covers a Kbd.
           */}
          {arrow && (
            <BaseTooltip.Arrow
              data-slot="tooltip-arrow"
              aria-hidden
              className="-z-10 size-2 rotate-45 rounded-[2px] bg-foreground data-[side=bottom]:-top-1 data-[side=left]:-right-1 data-[side=right]:-left-1 data-[side=top]:-bottom-1"
            />
          )}
        </BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  );
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
