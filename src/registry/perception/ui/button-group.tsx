"use client";

import { Separator } from "@base-ui/react/separator";
import type { ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

const orientations = {
  // Inner corners go square and touching borders overlap, so outline buttons share one line.
  horizontal:
    "flex-row [&>*:not(:first-child)]:-ml-px [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none",
  vertical:
    "flex-col [&>*:not(:first-child)]:-mt-px [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none",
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
        // A focused child rises, so its ring isn't covered by the neighbor that overlaps it.
        "flex w-fit items-stretch [&>*]:relative [&>*:focus-visible]:z-10 [&>*:has(:focus-visible)]:z-10 [&>*:active]:scale-100",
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
          "relative shrink-0 bg-input",
          orientation === "vertical" ? "w-px self-stretch" : "h-px w-full",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}

export { ButtonGroup, ButtonGroupSeparator };
