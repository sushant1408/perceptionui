"use client";

import { Select as BaseSelect } from "@base-ui/react/select";
import { CheckIcon, ChevronDownIcon, ChevronsUpDownIcon, ChevronUpIcon } from "lucide-react";
import { cn } from "@/registry/perception/lib/utils";

/** Pass `items` (value and label pairs) so the trigger shows the chosen item's label, not its value. */
function Select<Value, Multiple extends boolean | undefined = false>(props: BaseSelect.Root.Props<Value, Multiple>) {
  return <BaseSelect.Root {...props} />;
}

const sizes = {
  sm: "h-7 pointer-coarse:h-11",
  default: "h-8 pointer-coarse:h-11",
} as const;

export interface SelectTriggerOwnProps {
  /**
   * 32px, or 28px for dense rows. On touch screens both grow to 44px.
   * @remarks `"sm" | "default"`
   * @defaultValue "default"
   */
  size?: keyof typeof sizes;
}

/** The field that shows the choice and opens the list. It looks like an Input. */
function SelectTrigger({ size = "default", className, children, ...props }: SelectTriggerOwnProps & BaseSelect.Trigger.Props) {
  return (
    <BaseSelect.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={(state) =>
        cn(
          // 14px text for a mouse, 16px on touch so iOS doesn't zoom, like Input.
          "flex w-fit min-w-0 touch-manipulation items-center justify-between gap-2 rounded-lg border border-input bg-transparent pr-2 pl-2.5 text-left text-[length:var(--field-text,1rem)] whitespace-nowrap pointer-fine:[--field-text:0.875rem] transition-[border-color,outline-color,box-shadow] duration-150 ease-out select-none",
          "not-data-disabled:not-aria-invalid:not-data-invalid:hover:border-foreground/25 data-popup-open:border-foreground/25",
          "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
          "data-invalid:border-destructive aria-invalid:border-destructive data-invalid:focus-visible:outline-destructive data-invalid:focus-visible:ring-destructive/20 aria-invalid:focus-visible:outline-destructive aria-invalid:focus-visible:ring-destructive/20",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50",
          sizes[size],
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      {children}
      <BaseSelect.Icon data-slot="select-icon" className="flex shrink-0 text-muted-foreground">
        <ChevronsUpDownIcon aria-hidden className="size-4" strokeWidth={1.75} />
      </BaseSelect.Icon>
    </BaseSelect.Trigger>
  );
}

/** The chosen item's label, or the placeholder in muted text until there is one. */
function SelectValue({ className, ...props }: BaseSelect.Value.Props) {
  return (
    <BaseSelect.Value
      data-slot="select-value"
      className={(state) =>
        cn("min-w-0 flex-1 truncate data-placeholder:text-muted-foreground", typeof className === "function" ? className(state) : className)
      }
      {...props}
    />
  );
}

export interface SelectContentOwnProps {
  /**
   * Opens the list over the trigger with the chosen item sitting on it, like a native select. Set
   * `false` to open it below the trigger instead. Touch always opens it below.
   * @defaultValue true
   */
  alignItemWithTrigger?: boolean;
  /**
   * Which side of the trigger it opens on, when not aligned with the chosen item.
   * @remarks `"top" | "right" | "bottom" | "left"`
   * @defaultValue "bottom"
   */
  side?: BaseSelect.Positioner.Props["side"];
  /**
   * Distance from the trigger, in pixels, when not aligned with the chosen item.
   * @defaultValue 4
   */
  sideOffset?: number;
  /**
   * How it lines up with the trigger along that side.
   * @remarks `"start" | "center" | "end"`
   * @defaultValue "start"
   */
  align?: BaseSelect.Positioner.Props["align"];
}

// 1px inside the popup: an opaque arrow flush with the edge would paint over its inset hairline.
const scrollArrow =
  "absolute inset-x-px z-10 flex h-6 cursor-default items-center justify-center bg-popover text-muted-foreground [&_svg]:size-4";

/** The list of choices. It fades in, at least as wide as its trigger. */
function SelectContent({
  alignItemWithTrigger = true,
  side = "bottom",
  sideOffset = 4,
  align = "start",
  className,
  children,
  ...props
}: SelectContentOwnProps & BaseSelect.Popup.Props) {
  return (
    <BaseSelect.Portal>
      <BaseSelect.Positioner
        alignItemWithTrigger={alignItemWithTrigger}
        side={side}
        sideOffset={sideOffset}
        align={align}
        className="z-50 outline-none select-none"
      >
        <BaseSelect.Popup
          data-slot="select-content"
          className={(state) =>
            cn(
              // A column capped at the window: the list shrinks to fit, so a max-h- className caps what scrolls.
              "relative flex max-h-(--available-height) max-w-(--available-width) min-w-(--anchor-width) flex-col overflow-hidden rounded-xl bg-popover p-1 text-popover-foreground outline-none",
              "shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_2px_4px_oklch(0_0_0/0.04),0_12px_32px_-8px_oklch(0_0_0/0.18)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.09)]",
              "transition-opacity duration-120 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0",
              typeof className === "function" ? className(state) : className,
            )
          }
          {...props}
        >
          <BaseSelect.ScrollUpArrow data-slot="select-scroll-up" className={cn(scrollArrow, "top-px rounded-t-[11px]")}>
            <ChevronUpIcon aria-hidden />
          </BaseSelect.ScrollUpArrow>
          <BaseSelect.List
            data-slot="select-list"
            className="-mx-1 max-h-[calc(var(--available-height)-0.5rem)] min-h-0 scroll-py-6 overflow-y-auto overscroll-contain px-1"
          >
            {children}
          </BaseSelect.List>
          <BaseSelect.ScrollDownArrow data-slot="select-scroll-down" className={cn(scrollArrow, "bottom-px rounded-b-[11px]")}>
            <ChevronDownIcon aria-hidden />
          </BaseSelect.ScrollDownArrow>
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  );
}

/** One choice. A check marks the chosen one, at the end, in space kept for it. */
function SelectItem({ className, children, ...props }: BaseSelect.Item.Props) {
  return (
    <BaseSelect.Item
      data-slot="select-item"
      className={(state) =>
        cn(
          "relative flex h-8 w-full cursor-default items-center gap-2 rounded-lg px-2 pr-8 text-sm outline-none select-none pointer-coarse:h-11 pointer-coarse:text-base",
          "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
          "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      <BaseSelect.ItemText className="flex min-w-0 flex-1 items-center gap-2 truncate">{children}</BaseSelect.ItemText>
      <BaseSelect.ItemIndicator data-slot="select-item-indicator" className="absolute right-2 flex size-4 items-center justify-center">
        <CheckIcon aria-hidden className="size-4 text-foreground" strokeWidth={2} />
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}

/** Items that belong together, under a SelectLabel. */
function SelectGroup(props: BaseSelect.Group.Props) {
  return <BaseSelect.Group data-slot="select-group" {...props} />;
}

/** A group's heading. */
function SelectLabel({ className, ...props }: BaseSelect.GroupLabel.Props) {
  return (
    <BaseSelect.GroupLabel
      data-slot="select-label"
      className={(state) =>
        cn("px-2 py-1.5 text-xs text-muted-foreground", typeof className === "function" ? className(state) : className)
      }
      {...props}
    />
  );
}

/** A line between groups. */
function SelectSeparator({ className, ...props }: BaseSelect.Separator.Props) {
  return (
    <BaseSelect.Separator
      data-slot="select-separator"
      className={(state) =>
        cn("-mx-1 my-1 h-px bg-border", typeof className === "function" ? className(state) : className)
      }
      {...props}
    />
  );
}

export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue };
