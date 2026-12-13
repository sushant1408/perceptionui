"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

function Popover(props: BasePopover.Root.Props) {
  return <BasePopover.Root {...props} />;
}

/** The button that opens it. Pass a Button to `render` so it stays a real button. */
function PopoverTrigger(props: BasePopover.Trigger.Props) {
  return <BasePopover.Trigger data-slot="popover-trigger" {...props} />;
}

export interface PopoverContentOwnProps {
  /**
   * Which side of the trigger it opens on. It flips when there isn't room.
   * @remarks `"top" | "right" | "bottom" | "left"`
   * @defaultValue "bottom"
   */
  side?: BasePopover.Positioner.Props["side"];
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
  align?: BasePopover.Positioner.Props["align"];
}

/**
 * A floating panel for a few fields or a short note, anchored to its trigger. It fades in, holds focus
 * while open, and Escape or a click outside closes it.
 */
function PopoverContent({
  side = "bottom",
  sideOffset = 8,
  align = "center",
  className,
  ...props
}: PopoverContentOwnProps & BasePopover.Popup.Props) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner side={side} sideOffset={sideOffset} align={align} className="z-50">
        <BasePopover.Popup
          data-slot="popover-content"
          className={(state) =>
            cn(
              "flex max-h-(--available-height) w-72 max-w-(--available-width) flex-col gap-4 overflow-y-auto overscroll-contain rounded-xl bg-popover p-4 text-sm text-popover-foreground outline-none",
              "shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_2px_4px_oklch(0_0_0/0.04),0_12px_32px_-8px_oklch(0_0_0/0.18)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.09)]",
              "transition-opacity duration-120 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0",
              typeof className === "function" ? className(state) : className,
            )
          }
          {...props}
        />
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

/** Title and description, stacked at the top of the content. */
function PopoverHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="popover-header" className={cn("flex flex-col gap-1", className)} {...props} />;
}

/** Names the popover for screen readers. */
function PopoverTitle({ className, ...props }: BasePopover.Title.Props) {
  return (
    <BasePopover.Title
      data-slot="popover-title"
      className={(state) =>
        cn("text-sm font-medium text-foreground", typeof className === "function" ? className(state) : className)
      }
      {...props}
    />
  );
}

/** Describes the popover for screen readers. */
function PopoverDescription({ className, ...props }: BasePopover.Description.Props) {
  return (
    <BasePopover.Description
      data-slot="popover-description"
      className={(state) =>
        cn("text-[13px] text-pretty text-muted-foreground", typeof className === "function" ? className(state) : className)
      }
      {...props}
    />
  );
}

/** Closes the popover. Pass a Button to `render`. */
function PopoverClose(props: BasePopover.Close.Props) {
  return <BasePopover.Close data-slot="popover-close" {...props} />;
}

export { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger };
