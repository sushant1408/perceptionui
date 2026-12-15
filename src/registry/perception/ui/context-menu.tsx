"use client";

import { ContextMenu as Menu } from "@base-ui/react/context-menu";
import { CheckIcon, ChevronRightIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

type ClassName<State> = string | ((state: State) => string | undefined) | undefined;

function merge<State>(base: string, className: ClassName<State>) {
  return (state: State) => cn(base, typeof className === "function" ? className(state) : className);
}

function ContextMenu(props: Menu.Root.Props) {
  return <Menu.Root {...props} />;
}

/**
 * The area that opens the menu: right click with a mouse, long press on touch. It brings no look of
 * its own, so it can wrap a card, a row or a canvas; it only stops a long press from selecting text.
 */
function ContextMenuTrigger({ className, ...props }: Menu.Trigger.Props) {
  return (
    <Menu.Trigger
      data-slot="context-menu-trigger"
      className={merge("select-none [-webkit-touch-callout:none]", className)}
      {...props}
    />
  );
}

const surface = cn(
  "max-h-(--available-height) max-w-(--available-width) min-w-48 overflow-y-auto overscroll-contain rounded-xl bg-popover p-1 text-popover-foreground outline-none",
  "shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_2px_4px_oklch(0_0_0/0.04),0_12px_32px_-8px_oklch(0_0_0/0.18)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.09)]",
  "transition-opacity duration-120 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0",
);

export interface ContextMenuContentOwnProps {
  /**
   * Which side of the pointer it opens on. It flips when there isn't room.
   * @remarks `"top" | "right" | "bottom" | "left"`
   * @defaultValue "bottom"
   */
  side?: Menu.Positioner.Props["side"];
  /**
   * Distance from the pointer, in pixels.
   * @defaultValue 4
   */
  sideOffset?: number;
  /**
   * How it lines up with the pointer along that side.
   * @remarks `"start" | "center" | "end"`
   * @defaultValue "start"
   */
  align?: Menu.Positioner.Props["align"];
}

/** The menu itself. It fades in at the pointer. */
function ContextMenuContent({
  side = "bottom",
  sideOffset = 4,
  align = "start",
  className,
  ...props
}: ContextMenuContentOwnProps & Menu.Popup.Props) {
  return (
    <Menu.Portal>
      <Menu.Positioner side={side} sideOffset={sideOffset} align={align} className="z-50 outline-none">
        <Menu.Popup data-slot="context-menu-content" className={merge(surface, className)} {...props} />
      </Menu.Positioner>
    </Menu.Portal>
  );
}

/** Items that belong together. A ContextMenuLabel inside it names them. */
function ContextMenuGroup(props: Menu.Group.Props) {
  return <Menu.Group data-slot="context-menu-group" {...props} />;
}

const item = cn(
  "relative flex h-8 w-full cursor-default items-center gap-2 rounded-lg px-2 text-sm whitespace-nowrap outline-none select-none pointer-coarse:h-11 pointer-coarse:text-base",
  "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
);

/** Lines an item up with items that have a checkbox or radio mark. */
const inset = "pl-8";

export interface ContextMenuLabelOwnProps {
  /**
   * Indent it to line up with items that have a checkbox or radio mark.
   * @defaultValue false
   */
  inset?: boolean;
}

/** Names a group. Put it inside a ContextMenuGroup. */
function ContextMenuLabel({ inset: indent, className, ...props }: ContextMenuLabelOwnProps & Menu.GroupLabel.Props) {
  return (
    <Menu.GroupLabel
      data-slot="context-menu-label"
      className={merge(cn("px-2 py-1.5 text-xs text-muted-foreground", indent && inset), className)}
      {...props}
    />
  );
}

const variants = {
  default: "",
  destructive: "text-destructive data-highlighted:bg-destructive/10 data-highlighted:text-destructive [&_svg:not([class*='text-'])]:text-destructive",
} as const;

export interface ContextMenuItemOwnProps {
  /**
   * `destructive` for an action that deletes or can't be undone: red, with a red tint when highlighted.
   * @remarks `"default" | "destructive"`
   * @defaultValue "default"
   */
  variant?: keyof typeof variants;
  /**
   * Indent it to line up with items that have a checkbox or radio mark.
   * @defaultValue false
   */
  inset?: boolean;
}

/** An action. Choosing it runs `onClick` and closes the menu. */
function ContextMenuItem({
  variant = "default",
  inset: indent,
  className,
  ...props
}: ContextMenuItemOwnProps & Menu.Item.Props) {
  return (
    <Menu.Item
      data-slot="context-menu-item"
      data-variant={variant}
      className={merge(cn(item, variants[variant], indent && inset), className)}
      {...props}
    />
  );
}

/**
 * A link to another page, with the same look as an item. Choosing it closes the menu, so the menu
 * doesn't stay open after an in-app navigation; pass `closeOnClick={false}` to keep it open.
 */
function ContextMenuLinkItem({
  inset: indent,
  closeOnClick = true,
  className,
  ...props
}: Pick<ContextMenuItemOwnProps, "inset"> & Menu.LinkItem.Props) {
  return (
    <Menu.LinkItem
      data-slot="context-menu-link-item"
      closeOnClick={closeOnClick}
      className={merge(cn(item, indent && inset), className)}
      {...props}
    />
  );
}

/** The 16px slot at the start of checkbox and radio items, where the mark appears. */
const indicatorSlot = "pointer-events-none absolute left-2 flex size-4 items-center justify-center";

/** A setting that turns on and off. It stays open, so several can be changed in a row. */
function ContextMenuCheckboxItem({ className, children, ...props }: Menu.CheckboxItem.Props) {
  return (
    <Menu.CheckboxItem
      data-slot="context-menu-checkbox-item"
      closeOnClick={false}
      className={merge(cn(item, inset), className)}
      {...props}
    >
      <Menu.CheckboxItemIndicator className={indicatorSlot}>
        <CheckIcon aria-hidden className="size-4 text-foreground" strokeWidth={2} />
      </Menu.CheckboxItemIndicator>
      {children}
    </Menu.CheckboxItem>
  );
}

/** Choices where one is on at a time. */
function ContextMenuRadioGroup(props: Menu.RadioGroup.Props) {
  return <Menu.RadioGroup data-slot="context-menu-radio-group" {...props} />;
}

/** One choice in a ContextMenuRadioGroup, marked with a dot when it's the one. */
function ContextMenuRadioItem({ className, children, ...props }: Menu.RadioItem.Props) {
  return (
    <Menu.RadioItem
      data-slot="context-menu-radio-item"
      closeOnClick={false}
      className={merge(cn(item, inset), className)}
      {...props}
    >
      <Menu.RadioItemIndicator className={indicatorSlot}>
        <span aria-hidden className="size-2 rounded-full bg-foreground" />
      </Menu.RadioItemIndicator>
      {children}
    </Menu.RadioItem>
  );
}

/** A line between groups. */
function ContextMenuSeparator({ className, ...props }: Menu.Separator.Props) {
  return <Menu.Separator data-slot="context-menu-separator" className={merge("-mx-1 my-1 h-px bg-border", className)} {...props} />;
}

/** The keyboard shortcut for an item, at its end. */
function ContextMenuShortcut({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="context-menu-shortcut"
      className={cn("ml-auto pl-4 text-xs tracking-wide text-muted-foreground", className)}
      {...props}
    />
  );
}

/** A menu inside the menu, opened from a ContextMenuSubTrigger. */
function ContextMenuSub(props: Menu.SubmenuRoot.Props) {
  return <Menu.SubmenuRoot {...props} />;
}

/** The item that opens a submenu, on hover, click or ArrowRight. */
function ContextMenuSubTrigger({
  inset: indent,
  className,
  children,
  ...props
}: Pick<ContextMenuItemOwnProps, "inset"> & Menu.SubmenuTrigger.Props) {
  return (
    <Menu.SubmenuTrigger
      data-slot="context-menu-sub-trigger"
      className={merge(cn(item, "data-popup-open:bg-accent data-popup-open:text-accent-foreground", indent && inset), className)}
      {...props}
    >
      {children}
      <ChevronRightIcon aria-hidden className="ml-auto size-4" />
    </Menu.SubmenuTrigger>
  );
}

/** The submenu itself. It opens beside its trigger, with its first item level with it. */
function ContextMenuSubContent({
  side = "right",
  sideOffset = 0,
  align = "start",
  alignOffset = -5,
  className,
  ...props
}: ContextMenuContentOwnProps & Pick<Menu.Positioner.Props, "alignOffset"> & Menu.Popup.Props) {
  return (
    <Menu.Portal>
      <Menu.Positioner side={side} sideOffset={sideOffset} align={align} alignOffset={alignOffset} className="z-50 outline-none">
        <Menu.Popup data-slot="context-menu-sub-content" className={merge(cn(surface, "min-w-40"), className)} {...props} />
      </Menu.Positioner>
    </Menu.Portal>
  );
}

export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuLinkItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
};
