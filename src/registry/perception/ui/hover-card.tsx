"use client";

import { PreviewCard } from "@base-ui/react/preview-card";
import { cn } from "@/registry/perception/lib/utils";

function HoverCard(props: PreviewCard.Root.Props) {
  return <PreviewCard.Root {...props} />;
}

/**
 * A link that shows the card while it's hovered or focused. It stays a real link: on touch, or
 * without hover, it simply goes where it points. `delay` and `closeDelay` set the timing.
 */
function HoverCardTrigger({ className, ...props }: PreviewCard.Trigger.Props) {
  return (
    <PreviewCard.Trigger
      data-slot="hover-card-trigger"
      className={(state) =>
        cn(
          "rounded-sm transition-[color,text-decoration-color,outline-color,box-shadow] duration-150 ease-out",
          "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}

export interface HoverCardContentOwnProps {
  /**
   * Which side of the trigger it opens on. It flips when there isn't room.
   * @remarks `"top" | "right" | "bottom" | "left"`
   * @defaultValue "bottom"
   */
  side?: PreviewCard.Positioner.Props["side"];
  /**
   * Distance from the trigger, in pixels.
   * @defaultValue 8
   */
  sideOffset?: number;
  /**
   * How it lines up with the trigger along that side.
   * @remarks `"start" | "center" | "end"`
   * @defaultValue "center"
   */
  align?: PreviewCard.Positioner.Props["align"];
}

/** A preview of what the link leads to. Touch screens never show it, so it should only add to the link. */
function HoverCardContent({
  side = "bottom",
  sideOffset = 8,
  align = "center",
  className,
  ...props
}: HoverCardContentOwnProps & PreviewCard.Popup.Props) {
  return (
    <PreviewCard.Portal>
      <PreviewCard.Positioner side={side} sideOffset={sideOffset} align={align} className="z-50">
        <PreviewCard.Popup
          data-slot="hover-card-content"
          className={(state) =>
            cn(
              "w-64 max-w-(--available-width) rounded-xl bg-popover p-4 text-sm text-popover-foreground outline-none",
              "shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_2px_4px_oklch(0_0_0/0.04),0_12px_32px_-8px_oklch(0_0_0/0.18)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.09)]",
              "transition-opacity duration-120 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0",
              typeof className === "function" ? className(state) : className,
            )
          }
          {...props}
        />
      </PreviewCard.Positioner>
    </PreviewCard.Portal>
  );
}

export { HoverCard, HoverCardContent, HoverCardTrigger };
