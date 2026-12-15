"use client";

import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu";
import { ChevronDown } from "lucide-react";
import { cn } from "@/registry/perception/lib/utils";

export interface NavigationMenuOwnProps {
  /**
   * Shows a small arrow on the panel, pointing at the open trigger.
   * @defaultValue false
   */
  indicator?: boolean;
  /**
   * How the panel lines up with the open trigger.
   * @remarks `"start" | "center" | "end"`
   * @defaultValue "start"
   */
  align?: NavigationMenuPrimitive.Positioner.Props["align"];
}

/**
 * The bar of top-level links. It renders the floating panel itself: moving from one trigger to the
 * next glides the panel to its new place and size instead of closing and reopening it.
 */
function NavigationMenu({
  indicator = false,
  align = "start",
  className,
  children,
  ...props
}: NavigationMenuOwnProps & NavigationMenuPrimitive.Root.Props) {
  return (
    <NavigationMenuPrimitive.Root
      data-slot="navigation-menu"
      className={(state) =>
        cn("relative flex max-w-max items-center", typeof className === "function" ? className(state) : className)
      }
      {...props}
    >
      {children}
      <NavigationMenuPrimitive.Portal>
        <NavigationMenuPrimitive.Positioner
          data-slot="navigation-menu-positioner"
          side="bottom"
          sideOffset={8}
          collisionPadding={8}
          align={align}
          className="isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] data-instant:transition-none motion-reduce:transition-none before:absolute before:inset-x-0 before:-top-2 before:h-2 before:content-['']"
        >
          <NavigationMenuPrimitive.Popup
            data-slot="navigation-menu-popup"
            className={cn(
              "relative isolate h-(--popup-height) w-(--popup-width) origin-(--transform-origin) outline-none",
              "rounded-xl bg-popover text-popover-foreground",
              "shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_2px_4px_oklch(0_0_0/0.04),0_12px_32px_-8px_oklch(0_0_0/0.18)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.09)]",
              // The shared 120ms fade, plus the size glide between panels on the positioner's timing.
              "[transition:opacity_120ms_ease-out,width_200ms_cubic-bezier(0.32,0.72,0,1),height_200ms_cubic-bezier(0.32,0.72,0,1)] motion-reduce:[transition:opacity_120ms_ease-out]",
              "data-starting-style:opacity-0 data-ending-style:opacity-0",
            )}
          >
            {indicator && <NavigationMenuIndicator />}
            <NavigationMenuPrimitive.Viewport
              data-slot="navigation-menu-viewport"
              className="relative size-full overflow-hidden rounded-[inherit]"
            />
          </NavigationMenuPrimitive.Popup>
        </NavigationMenuPrimitive.Positioner>
      </NavigationMenuPrimitive.Portal>
    </NavigationMenuPrimitive.Root>
  );
}

function NavigationMenuList({ className, ...props }: NavigationMenuPrimitive.List.Props) {
  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      className={(state) =>
        cn("flex list-none items-center gap-1", typeof className === "function" ? className(state) : className)
      }
      {...props}
    />
  );
}

function NavigationMenuItem({ className, ...props }: NavigationMenuPrimitive.Item.Props) {
  return (
    <NavigationMenuPrimitive.Item
      data-slot="navigation-menu-item"
      className={(state) => cn("relative", typeof className === "function" ? className(state) : className)}
      {...props}
    />
  );
}

/** The trigger's look, for a plain link that sits in the bar beside the triggers. */
function navigationMenuTriggerStyle() {
  return "relative inline-flex h-8 w-max items-center justify-center gap-1 rounded-lg px-3 text-sm font-medium whitespace-nowrap select-none touch-manipulation transition-[background-color,color,outline-color,box-shadow] duration-150 ease-out hover:bg-accent hover:text-accent-foreground data-popup-open:bg-accent/60 outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 pointer-coarse:h-11";
}

function NavigationMenuTrigger({ className, children, ...props }: NavigationMenuPrimitive.Trigger.Props) {
  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      className={(state) =>
        cn(navigationMenuTriggerStyle(), "pr-2", typeof className === "function" ? className(state) : className)
      }
      {...props}
    >
      {children}
      <NavigationMenuPrimitive.Icon
        aria-hidden
        className="flex transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] data-popup-open:rotate-180 motion-reduce:transition-none"
      >
        <ChevronDown className="size-3.5 opacity-60" />
      </NavigationMenuPrimitive.Icon>
    </NavigationMenuPrimitive.Trigger>
  );
}

/**
 * One panel. Panels slide a little in the direction you moved and fade, while the popup glides
 * around them; on a phone a panel fills the width less 8px each side.
 */
function NavigationMenuContent({ className, ...props }: NavigationMenuPrimitive.Content.Props) {
  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      className={(state) =>
        cn(
          "h-full w-[calc(100vw-1rem)] p-1 min-[500px]:w-max",
          "transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] data-starting-style:opacity-0 data-ending-style:opacity-0",
          "data-starting-style:data-[activation-direction=left]:-translate-x-4 data-starting-style:data-[activation-direction=right]:translate-x-4",
          "data-ending-style:data-[activation-direction=left]:translate-x-4 data-ending-style:data-[activation-direction=right]:-translate-x-4",
          "motion-reduce:translate-none motion-reduce:transition-opacity",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}

/** A link in a panel or in the bar. Give it a title and, in panels, a muted line under it. */
function NavigationMenuLink({ className, ...props }: NavigationMenuPrimitive.Link.Props) {
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      className={(state) =>
        cn(
          "flex flex-col gap-1 rounded-lg px-2 py-2 text-sm touch-manipulation pointer-coarse:min-h-11 pointer-coarse:text-base",
          "transition-[background-color,color,outline-color,box-shadow] duration-150 ease-out hover:bg-accent hover:text-accent-foreground data-active:bg-accent/60",
          "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
          "[&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}

/** The panel's arrow. `NavigationMenu` renders it when given `indicator`. */
function NavigationMenuIndicator({ className, ...props }: NavigationMenuPrimitive.Arrow.Props) {
  return (
    <NavigationMenuPrimitive.Arrow
      data-slot="navigation-menu-indicator"
      aria-hidden
      className={(state) =>
        cn(
          "-z-10 size-2.5 rotate-45 rounded-[2px] bg-popover transition-[left,right] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
          "shadow-[-1px_-1px_0_0_oklch(0_0_0/0.06)] dark:shadow-[-1px_-1px_0_0_oklch(1_0_0/0.09)]",
          "data-[side=bottom]:-top-[5px] data-[side=top]:-bottom-[5px] data-[side=top]:rotate-[225deg]",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
};
