"use client";

import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { createContext, useContext } from "react";
import { cn } from "@/registry/perception/lib/utils";
import { Toggle, type ToggleOwnProps } from "@/registry/perception/ui/toggle";

const ToggleGroupContext = createContext<ToggleOwnProps>({});

const spacings = { 0: "", 1: "gap-1", 2: "gap-2" } as const;

const joined = {
  // Inner corners go square and touching borders overlap, so outline items share one line.
  horizontal:
    "[&>*:not(:first-child)]:-ml-px [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none",
  vertical:
    "[&>*:not(:first-child)]:-mt-px [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none",
} as const;

export interface ToggleGroupOwnProps extends ToggleOwnProps {
  /**
   * The gap between items: 0 joins them into one control, like a ButtonGroup; 1 and 2 are 4px and 8px.
   * @remarks `0 | 1 | 2`
   * @defaultValue 2
   */
  spacing?: keyof typeof spacings;
}

/**
 * A set of toggles: one pressed at a time, or several with `multiple`. Items take the group's
 * `variant` and `size`. Give the group an `aria-label` saying what it controls.
 */
function ToggleGroup({
  variant,
  size,
  spacing = 2,
  orientation = "horizontal",
  className,
  children,
  ...props
}: ToggleGroupOwnProps & BaseToggleGroup.Props) {
  return (
    <BaseToggleGroup
      data-slot="toggle-group"
      data-spacing={spacing}
      orientation={orientation}
      className={(state) =>
        cn(
          "flex w-fit items-center",
          orientation === "vertical" ? "flex-col items-stretch" : "flex-row",
          spacings[spacing],
          spacing === 0 && [
            // A focused item rises, so its ring isn't covered by the neighbor that overlaps it.
            "[&>*]:relative [&>*:focus-visible]:z-10",
            joined[orientation],
          ],
          // On touch, small items grow to 44px themselves at every spacing: with 8px or less between
          // them, invisible 44px hit areas would reach over the item beside them.
          "pointer-coarse:[&>[data-size=xs]]:h-11 pointer-coarse:[&>[data-size=sm]]:h-11 pointer-coarse:[&>[data-size=xs]]:min-w-11 pointer-coarse:[&>[data-size=sm]]:min-w-11 pointer-coarse:[&>*]:before:hidden",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size }}>{children}</ToggleGroupContext.Provider>
    </BaseToggleGroup>
  );
}

/** One toggle in a group. Give it a `value`; its own `variant` and `size` win over the group's. */
function ToggleGroupItem({ variant, size, ...props }: ToggleOwnProps & BaseToggle.Props) {
  const group = useContext(ToggleGroupContext);
  return <Toggle data-slot="toggle-group-item" variant={variant ?? group.variant} size={size ?? group.size} {...props} />;
}

export { ToggleGroup, ToggleGroupItem };
