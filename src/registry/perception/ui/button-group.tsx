"use client";

import { Separator } from "@base-ui/react/separator";
import type { ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

const orientations = {
  // Inner corners go square and touching borders overlap, so outline buttons share one line.
  // Groups nested inside keep their own joins and sit apart instead. "Not last" skips the hidden
  // focus guards an open menu or popover puts after its trigger, so the last button keeps its corners.
  horizontal:
    "flex-row [&>*:not(:first-child):not([data-slot=button-group])]:-ml-px [&>*:not(:first-child)]:rounded-l-none [&>*:has(~:not([data-base-ui-focus-guard],[aria-owns]))]:rounded-r-none",
  vertical:
    "flex-col [&>*:not(:first-child):not([data-slot=button-group])]:-mt-px [&>*:not(:first-child)]:rounded-t-none [&>*:has(~:not([data-base-ui-focus-guard],[aria-owns]))]:rounded-b-none",
} as const;

export interface ButtonGroupOwnProps {
  /**
   * Which way the buttons run.
   * @remarks `"horizontal" | "vertical"`
   * @defaultValue "horizontal"
   */
  orientation?: keyof typeof orientations;
}

/** Buttons (and inputs) joined into one control. Give it an `aria-label` saying what the group does. */
function ButtonGroup({
  orientation = "horizontal",
  className,
  ...props
}: ButtonGroupOwnProps & ComponentProps<"div">) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(
        // A focused child rises, so its ring isn't covered by the neighbor that overlaps it. Joined
        // buttons don't shrink on press, which would pull them off their shared borders.
        "flex w-fit items-stretch has-[>[data-slot=button-group]]:gap-2 [&>*]:relative [&>*:focus-visible]:z-10 [&>*:has(:focus-visible)]:z-10 [&>*:active]:scale-100",
        // On touch, small and icon buttons grow to 44px themselves: their invisible 44px hit areas
        // would overlap their neighbors', and the row would stop lining up with 44px inputs.
        "pointer-coarse:[&>[data-size=xs]]:h-11 pointer-coarse:[&>[data-size=sm]]:h-11 pointer-coarse:[&>[data-size=icon]]:size-11 pointer-coarse:[&>[data-size=icon-xs]]:size-11 pointer-coarse:[&>[data-size=icon-sm]]:size-11 pointer-coarse:[&>*]:before:hidden",
        orientations[orientation],
        className,
      )}
      {...props}
    />
  );
}

/** A line between two buttons. Vertical by default, for a horizontal group. */
function ButtonGroupSeparator({ orientation = "vertical", className, ...props }: Separator.Props) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={(state) =>
        cn(
          // z-10: the button after it overlaps it by 1px to join borders, and would hide it.
          "relative z-10 shrink-0 bg-input",
          orientation === "vertical" ? "w-px self-stretch" : "h-px w-full",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}

export { ButtonGroup, ButtonGroupSeparator };
