"use client";

import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { Children, isValidElement, type ReactNode } from "react";
import { cn } from "@/registry/perception/lib/utils";

// No press scale: toggles sit in toolbars and get clicked again and again.
const base =
  "relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg text-sm font-medium whitespace-nowrap text-muted-foreground select-none touch-manipulation transition-[background-color,border-color,color,outline-color,box-shadow] duration-150 ease-out not-data-pressed:hover:bg-accent/60 hover:text-foreground data-pressed:bg-accent data-pressed:text-accent-foreground outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

const variants = {
  default: "bg-transparent",
  outline: "border border-input bg-transparent",
} as const;

// On touch, small sizes keep their look and gain an invisible hit area at least 44px each way.
const touchTarget =
  "pointer-coarse:before:absolute pointer-coarse:before:top-1/2 pointer-coarse:before:left-1/2 pointer-coarse:before:h-11 pointer-coarse:before:w-[max(100%,2.75rem)] pointer-coarse:before:-translate-1/2";

const sizes = {
  xs: `h-6 min-w-6 gap-1 rounded-md px-1.5 text-xs [&_svg:not([class*='size-'])]:size-3.5 ${touchTarget}`,
  sm: `h-7 min-w-7 gap-1 px-2 text-[13px] ${touchTarget}`,
  default: "h-8 min-w-8 px-2 pointer-coarse:h-11 pointer-coarse:min-w-11",
  lg: "h-10 min-w-10 px-2.5 pointer-coarse:h-11 pointer-coarse:min-w-11",
} as const;

export interface ToggleOwnProps {
  /**
   * `outline` adds a hairline border, for a toggle that stands on its own.
   * @remarks `"default" | "outline"`
   * @defaultValue "default"
   */
  variant?: keyof typeof variants;
  /**
   * 24px, 28px, 32px or 40px tall, and at least as wide. On touch screens `default` and `lg` grow to
   * 44px, and the smaller sizes get a 44px hit area without changing how they look.
   * @remarks `"xs" | "sm" | "default" | "lg"`
   * @defaultValue "default"
   */
  size?: keyof typeof sizes;
}

/** The toggle's classes, for elements that should look like one. */
function toggleVariants({
  variant = "default",
  size = "default",
  className,
}: ToggleOwnProps & { className?: string } = {}): string {
  return cn(base, variants[variant], sizes[size], className);
}

/**
 * One element and no text, like a lone icon. CSS can't tell (`:only-child` ignores text), so this
 * reads the children.
 */
function isIconOnly(children: ReactNode) {
  const parts = Children.toArray(children);
  return parts.length === 1 && isValidElement(parts[0]);
}

/** A button that stays pressed, like Bold in a toolbar. Give an icon-only toggle an `aria-label`. */
function Toggle({
  variant = "default",
  size = "default",
  className,
  children,
  ...props
}: ToggleOwnProps & BaseToggle.Props) {
  // An icon-only toggle drops its side padding, so it stays square at its minimum width even with a border.
  const iconOnly = isIconOnly(children);
  return (
    <BaseToggle
      data-slot="toggle"
      data-variant={variant}
      data-size={size}
      className={(state) =>
        toggleVariants({
          variant,
          size,
          className: cn(iconOnly && "px-0", typeof className === "function" ? className(state) : className),
        })
      }
      {...props}
    >
      {children}
    </BaseToggle>
  );
}

export { Toggle, toggleVariants };
