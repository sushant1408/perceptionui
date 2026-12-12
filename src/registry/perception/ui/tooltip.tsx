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
   * Distance from the trigger, in pixels.
   * @defaultValue 6
   */
  sideOffset?: number;
  /**
   * How it lines up with the trigger along that side.
   * @remarks `"start" | "center" | "end"`
   * @defaultValue "center"
   */
  align?: BaseTooltip.Positioner.Props["align"];
}

/** The hint itself: a small inverted label that fades in. */
function TooltipContent({
  side = "top",
  sideOffset = 6,
  align = "center",
  className,
  ...props
}: TooltipContentOwnProps & BaseTooltip.Popup.Props) {
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner side={side} sideOffset={sideOffset} align={align} className="z-50">
        <BaseTooltip.Popup
          data-slot="tooltip-content"
          className={(state) =>
            cn(
              "flex max-w-64 items-center gap-1.5 rounded-md bg-foreground px-2 py-1 text-xs text-balance text-background shadow-sm transition-opacity duration-120 ease-out data-ending-style:opacity-0 data-instant:transition-none data-starting-style:opacity-0 [&_[data-slot=kbd]]:bg-background/15 [&_[data-slot=kbd]]:text-background",
              typeof className === "function" ? className(state) : className,
            )
          }
          {...props}
        />
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  );
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
