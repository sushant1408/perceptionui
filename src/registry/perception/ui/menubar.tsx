"use client";

import { Menu } from "@base-ui/react/menu";
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import { CheckIcon, ChevronRightIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { Kbd } from "@/registry/perception/ui/kbd";
import { cn } from "@/registry/perception/lib/utils";

type ClassName<State> = string | ((state: State) => string | undefined) | undefined;

function merge<State>(base: string, className: ClassName<State>) {
  return (state: State) => cn(base, typeof className === "function" ? className(state) : className);
}

/** The bar that holds the menus, like a desktop app's File, Edit and View. Left and Right move between them. */
function Menubar({ className, ...props }: BaseMenubar.Props) {
  return (
    <BaseMenubar
      data-slot="menubar"
      className={merge("flex w-fit items-center gap-0.5 rounded-xl border border-border bg-background p-1", className)}
      {...props}
    />
  );
}

/** One menu in the bar: a MenubarTrigger and its MenubarContent. */
function MenubarMenu(props: Menu.Root.Props) {
  return <Menu.Root {...props} />;
}

/** A menu's name in the bar. It stays highlighted while its menu is open. */
function MenubarTrigger({ className, ...props }: Menu.Trigger.Props) {
  return (
    <Menu.Trigger
      data-slot="menubar-trigger"
      className={merge(
        cn(
          "flex h-8 items-center rounded-lg px-2.5 text-sm font-medium select-none pointer-coarse:h-11 pointer-coarse:px-3 pointer-coarse:text-base",
          "transition-[background-color,outline-color,box-shadow] duration-150 ease-out hover:bg-accent data-popup-open:bg-accent data-popup-open:text-accent-foreground",
          "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 data-disabled:pointer-events-none data-disabled:opacity-50",
        ),
        className,
      )}
      {...props}
    />
  );
}

const surface = cn(
  "max-h-(--available-height) max-w-(--available-width) min-w-48 overflow-y-auto overscroll-contain rounded-xl bg-popover p-1 text-popover-foreground outline-none",
  "shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_2px_4px_oklch(0_0_0/0.04),0_12px_32px_-8px_oklch(0_0_0/0.18)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.09)]",
  "transition-opacity duration-120 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0",
);

export interface MenubarContentOwnProps {
  /**
   * Which side of the trigger it opens on. It flips when there isn't room.
   * @remarks `"top" | "right" | "bottom" | "left"`
   * @defaultValue "bottom"
   */
  side?: Menu.Positioner.Props["side"];
  /**
   * Distance from the trigger, in pixels.
   * @defaultValue 8
   */
  sideOffset?: number;
  /**
   * How it lines up with the trigger along that side.
   * @remarks `"start" | "center" | "end"`
   * @defaultValue "start"
   */
  align?: Menu.Positioner.Props["align"];
  /**
   * Nudge along that side, in pixels. The default lines the first item's text up with the trigger's.
   * @defaultValue -4
   */
  alignOffset?: number;
}

/** A menu itself. It fades in below its trigger. */
function MenubarContent({
  side = "bottom",
  sideOffset = 8,
  align = "start",
  alignOffset = -4,
  className,
  ...props
}: MenubarContentOwnProps & Menu.Popup.Props) {
  return (
    <Menu.Portal>
      <Menu.Positioner side={side} sideOffset={sideOffset} align={align} alignOffset={alignOffset} className="z-50 outline-none">
        <Menu.Popup data-slot="menubar-content" className={merge(surface, className)} {...props} />
      </Menu.Positioner>
    </Menu.Portal>
  );
}

/** Items that belong together. A MenubarLabel inside it names them. */
function MenubarGroup(props: Menu.Group.Props) {
  return <Menu.Group data-slot="menubar-group" {...props} />;
}

const item = cn(
  "relative flex h-8 w-full cursor-default items-center gap-2 rounded-lg px-2 text-sm whitespace-nowrap outline-none select-none pointer-coarse:h-11 pointer-coarse:text-base",
  "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
);

/** Lines an item up with items that have a checkbox or radio mark. */
const inset = "pl-8";

export interface MenubarLabelOwnProps {
  /**
   * Indent it to line up with items that have a checkbox or radio mark.
   * @defaultValue false
   */
  inset?: boolean;
}

/** Names a group. Put it inside a MenubarGroup. */
function MenubarLabel({ inset: indent, className, ...props }: MenubarLabelOwnProps & Menu.GroupLabel.Props) {
  return (
    <Menu.GroupLabel
      data-slot="menubar-label"
      className={merge(cn("px-2 py-1.5 text-xs text-muted-foreground", indent && inset), className)}
      {...props}
    />
  );
}

const variants = {
  default: "",
  destructive: "text-destructive data-highlighted:bg-destructive/10 data-highlighted:text-destructive [&_svg:not([class*='text-'])]:text-destructive",
} as const;

export interface MenubarItemOwnProps {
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
function MenubarItem({ variant = "default", inset: indent, className, ...props }: MenubarItemOwnProps & Menu.Item.Props) {
  return (
    <Menu.Item
      data-slot="menubar-item"
      data-variant={variant}
      className={merge(cn(item, variants[variant], indent && inset), className)}
      {...props}
    />
  );
}

/** The 16px slot at the start of checkbox and radio items, where the mark appears. */
const indicatorSlot = "pointer-events-none absolute left-2 flex size-4 items-center justify-center";

/** A setting that turns on and off. It stays open, so several can be changed in a row. */
function MenubarCheckboxItem({ className, children, ...props }: Menu.CheckboxItem.Props) {
  return (
    <Menu.CheckboxItem data-slot="menubar-checkbox-item" closeOnClick={false} className={merge(cn(item, inset), className)} {...props}>
      <Menu.CheckboxItemIndicator className={indicatorSlot}>
        <CheckIcon aria-hidden className="size-4 text-foreground" strokeWidth={2} />
      </Menu.CheckboxItemIndicator>
      {children}
    </Menu.CheckboxItem>
  );
}

/** Choices where one is on at a time. */
function MenubarRadioGroup(props: Menu.RadioGroup.Props) {
  return <Menu.RadioGroup data-slot="menubar-radio-group" {...props} />;
}

/** One choice in a MenubarRadioGroup, marked with a dot when it's the one. */
function MenubarRadioItem({ className, children, ...props }: Menu.RadioItem.Props) {
  return (
    <Menu.RadioItem data-slot="menubar-radio-item" closeOnClick={false} className={merge(cn(item, inset), className)} {...props}>
      <Menu.RadioItemIndicator className={indicatorSlot}>
        <span aria-hidden className="size-2 rounded-full bg-foreground" />
      </Menu.RadioItemIndicator>
      {children}
    </Menu.RadioItem>
  );
}

/** A line between groups. */
function MenubarSeparator({ className, ...props }: Menu.Separator.Props) {
  return <Menu.Separator data-slot="menubar-separator" className={merge("-mx-1 my-1 h-px bg-border", className)} {...props} />;
}

/** The keyboard shortcut for an item, at its end, in a key cap. */
function MenubarShortcut({ className, children, ...props }: ComponentProps<"span">) {
  return (
    <span data-slot="menubar-shortcut" className={cn("ml-auto pl-4", className)} {...props}>
      <Kbd>{children}</Kbd>
    </span>
  );
}

/** A menu inside a menu, opened from a MenubarSubTrigger. */
function MenubarSub(props: Menu.SubmenuRoot.Props) {
  return <Menu.SubmenuRoot {...props} />;
}

/** The item that opens a submenu, on hover, click or ArrowRight. */
function MenubarSubTrigger({
  inset: indent,
  className,
  children,
  ...props
}: Pick<MenubarItemOwnProps, "inset"> & Menu.SubmenuTrigger.Props) {
  return (
    <Menu.SubmenuTrigger
      data-slot="menubar-sub-trigger"
      className={merge(cn(item, "data-popup-open:bg-accent data-popup-open:text-accent-foreground", indent && inset), className)}
      {...props}
    >
      {children}
      <ChevronRightIcon aria-hidden className="ml-auto size-4" />
    </Menu.SubmenuTrigger>
  );
}

/** The submenu itself. It opens beside its trigger, with its first item level with it. */
function MenubarSubContent({
  side = "right",
  sideOffset = 0,
  align = "start",
  alignOffset = -5,
  className,
  ...props
}: MenubarContentOwnProps & Menu.Popup.Props) {
  return (
    <Menu.Portal>
      <Menu.Positioner side={side} sideOffset={sideOffset} align={align} alignOffset={alignOffset} className="z-50 outline-none">
        <Menu.Popup data-slot="menubar-sub-content" className={merge(cn(surface, "min-w-40"), className)} {...props} />
      </Menu.Positioner>
    </Menu.Portal>
  );
}

export {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
};
