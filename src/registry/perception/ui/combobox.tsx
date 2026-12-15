"use client";

import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { CheckIcon, ChevronsUpDownIcon, XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/registry/perception/lib/utils";

type ClassName<State> = string | ((state: State) => string | undefined) | undefined;

function merge<State>(base: string, className: ClassName<State>) {
  return (state: State) => cn(base, typeof className === "function" ? className(state) : className);
}

/**
 * A text field that filters a list as you type and picks from it. Pass `items` and render each one in
 * `ComboboxList`. It only accepts listed values; for free text with suggestions, use Autocomplete.
 */
function Combobox<Value, Multiple extends boolean | undefined = false>(props: BaseCombobox.Root.Props<Value, Multiple>) {
  return <BaseCombobox.Root {...props} />;
}

/** The field look, shared by the single input and the chips field. */
const field = cn(
  "relative flex w-full min-w-0 items-center rounded-lg border border-input bg-transparent transition-[border-color,outline-color,box-shadow] duration-150 ease-out",
  "not-has-[[data-slot=combobox-input]:disabled]:not-has-[[data-slot=combobox-input][aria-invalid=true]]:hover:border-foreground/25",
  "outline-1 -outline-offset-1 outline-transparent has-[[data-slot=combobox-input]:focus-visible]:outline-ring has-[[data-slot=combobox-input]:focus-visible]:ring-2 has-[[data-slot=combobox-input]:focus-visible]:ring-ring/20",
  "has-[[data-slot=combobox-input][aria-invalid=true]]:border-destructive has-[[data-slot=combobox-input][data-invalid]]:border-destructive has-[[data-slot=combobox-input][aria-invalid=true]:focus-visible]:outline-destructive has-[[data-slot=combobox-input][aria-invalid=true]:focus-visible]:ring-destructive/20 has-[[data-slot=combobox-input][data-invalid]:focus-visible]:outline-destructive has-[[data-slot=combobox-input][data-invalid]:focus-visible]:ring-destructive/20",
  "has-[[data-slot=combobox-input]:disabled]:cursor-not-allowed has-[[data-slot=combobox-input]:disabled]:opacity-50",
);

/** 14px text for a mouse, 16px on touch so iOS doesn't zoom. */
const fieldText = "text-[length:var(--field-text,1rem)] pointer-fine:[--field-text:0.875rem]";

const iconButton = cn(
  "relative flex size-6 shrink-0 touch-manipulation items-center justify-center rounded-[4px] text-muted-foreground transition-[background-color,color,outline-color,box-shadow] duration-150 ease-out",
  // 44px tall to a finger, without overlapping its neighbor.
  "before:absolute before:inset-x-0 before:-inset-y-1.5 pointer-coarse:size-8",
  "hover:bg-accent hover:text-foreground outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
  "disabled:pointer-events-none [&_svg]:size-4",
);

export interface ComboboxInputOwnProps {
  /**
   * Show the button that opens the full list.
   * @defaultValue true
   */
  showTrigger?: boolean;
  /**
   * Show a button that clears the choice. It appears once there is one.
   * @defaultValue false
   */
  showClear?: boolean;
  /** An icon or text before the input, like a search icon. */
  children?: ReactNode;
}

/** The field to type in. It looks like an Input; `className` sizes the whole field. */
function ComboboxInput({
  showTrigger = true,
  showClear = false,
  className,
  children,
  ...props
}: ComboboxInputOwnProps & Omit<BaseCombobox.Input.Props, "children">) {
  return (
    <BaseCombobox.InputGroup
      data-slot="combobox-input-group"
      className={merge(cn(field, "h-8 pointer-coarse:h-11"), className as ClassName<BaseCombobox.InputGroup.State>)}
    >
      {children && (
        <span
          data-slot="combobox-addon"
          className="flex shrink-0 items-center pl-2.5 text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
        >
          {children}
        </span>
      )}
      <BaseCombobox.Input
        data-slot="combobox-input"
        className={cn(
          "h-full min-w-0 flex-1 border-0 bg-transparent px-2.5 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
          children && "pl-2",
          (showTrigger || showClear) && "pr-1",
          fieldText,
        )}
        {...props}
      />
      {(showTrigger || showClear) && (
        <span className="flex shrink-0 items-center gap-0.5 pr-1">
          {showClear && (
            <BaseCombobox.Clear data-slot="combobox-clear" aria-label="Clear" className={iconButton}>
              <XIcon aria-hidden />
            </BaseCombobox.Clear>
          )}
          {showTrigger && (
            <BaseCombobox.Trigger data-slot="combobox-trigger" aria-label="Open list" className={iconButton}>
              <ChevronsUpDownIcon aria-hidden strokeWidth={1.75} />
            </BaseCombobox.Trigger>
          )}
        </span>
      )}
    </BaseCombobox.InputGroup>
  );
}

/** A button that opens the list, for a combobox whose input sits inside the popup. Pass a Button to `render`. */
function ComboboxTrigger(props: BaseCombobox.Trigger.Props) {
  return <BaseCombobox.Trigger data-slot="combobox-trigger" {...props} />;
}

/** The chosen value, rendered by a function of it. In multiple mode, render the chips from it. */
function ComboboxValue(props: BaseCombobox.Value.Props) {
  return <BaseCombobox.Value {...props} />;
}

export interface ComboboxContentOwnProps {
  /**
   * Which side of the field it opens on. It flips when there isn't room.
   * @remarks `"top" | "right" | "bottom" | "left"`
   * @defaultValue "bottom"
   */
  side?: BaseCombobox.Positioner.Props["side"];
  /**
   * Distance from the field, in pixels.
   * @defaultValue 4
   */
  sideOffset?: number;
  /**
   * How it lines up with the field along that side.
   * @remarks `"start" | "center" | "end"`
   * @defaultValue "start"
   */
  align?: BaseCombobox.Positioner.Props["align"];
}

/** The popup holding the list. It fades in, at least as wide as the field. */
function ComboboxContent({
  side = "bottom",
  sideOffset = 4,
  align = "start",
  className,
  ...props
}: ComboboxContentOwnProps & BaseCombobox.Popup.Props) {
  return (
    <BaseCombobox.Portal>
      <BaseCombobox.Positioner side={side} sideOffset={sideOffset} align={align} className="z-50 outline-none">
        <BaseCombobox.Popup
          data-slot="combobox-content"
          className={merge(
            cn(
              "flex max-h-[min(24rem,var(--available-height))] max-w-(--available-width) min-w-(--anchor-width) flex-col overflow-hidden rounded-xl bg-popover p-1 text-popover-foreground outline-none",
              "shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_2px_4px_oklch(0_0_0/0.04),0_12px_32px_-8px_oklch(0_0_0/0.18)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.09)]",
              "transition-opacity duration-120 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0",
            ),
            className,
          )}
          {...props}
        />
      </BaseCombobox.Positioner>
    </BaseCombobox.Portal>
  );
}

/** The scrolling list. Pass a function of each item, or the items themselves. */
function ComboboxList({ className, ...props }: BaseCombobox.List.Props) {
  return (
    <BaseCombobox.List
      data-slot="combobox-list"
      className={merge("-mx-1 min-h-0 flex-1 scroll-py-1 overflow-y-auto overscroll-contain px-1 data-empty:hidden", className)}
      {...props}
    />
  );
}

/** One choice. A check marks the chosen ones, at the end, in space kept for it. */
function ComboboxItem({ className, children, ...props }: BaseCombobox.Item.Props) {
  return (
    <BaseCombobox.Item
      data-slot="combobox-item"
      className={merge(
        cn(
          "relative flex h-8 w-full cursor-default items-center gap-2 rounded-lg px-2 pr-8 text-sm outline-none select-none pointer-coarse:h-11 pointer-coarse:text-base",
          "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
          "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
        ),
        className,
      )}
      {...props}
    >
      {children}
      <BaseCombobox.ItemIndicator data-slot="combobox-item-indicator" className="absolute right-2 flex size-4 items-center justify-center">
        <CheckIcon aria-hidden className="size-4 text-foreground" strokeWidth={2} />
      </BaseCombobox.ItemIndicator>
    </BaseCombobox.Item>
  );
}

/** Items that belong together, under a ComboboxLabel. Pass `items` for a grouped list. */
function ComboboxGroup(props: BaseCombobox.Group.Props) {
  return <BaseCombobox.Group data-slot="combobox-group" {...props} />;
}

/** A group's heading. */
function ComboboxLabel({ className, ...props }: BaseCombobox.GroupLabel.Props) {
  return <BaseCombobox.GroupLabel data-slot="combobox-label" className={merge("px-2 py-1.5 text-xs text-muted-foreground", className)} {...props} />;
}

/** Renders a group's items inside a ComboboxGroup. */
function ComboboxCollection(props: BaseCombobox.Collection.Props) {
  return <BaseCombobox.Collection {...props} />;
}

/** A line between groups. */
function ComboboxSeparator({ className, ...props }: BaseCombobox.Separator.Props) {
  return <BaseCombobox.Separator data-slot="combobox-separator" className={merge("-mx-1 my-1 h-px bg-border", className)} {...props} />;
}

/** Shown in place of the list when nothing matches. */
function ComboboxEmpty({ className, ...props }: BaseCombobox.Empty.Props) {
  return (
    <BaseCombobox.Empty
      data-slot="combobox-empty"
      className={merge("mx-auto max-w-[calc(var(--anchor-width)-0.5rem)] px-3 py-4 text-center text-sm text-balance text-muted-foreground empty:p-0", className)}
      {...props}
    />
  );
}

/** The field for multiple choices: chips for what's chosen, then the input. It wraps as chips are added. */
function ComboboxChips({ className, children, ...props }: BaseCombobox.InputGroup.Props) {
  return (
    <BaseCombobox.InputGroup
      data-slot="combobox-chips-field"
      className={merge(cn(field, "min-h-8 cursor-text py-1 pr-1 pl-1 pointer-coarse:min-h-11"), className)}
      {...props}
    >
      <BaseCombobox.Chips data-slot="combobox-chips" className="flex min-w-0 flex-1 flex-wrap items-center gap-1 pointer-coarse:gap-3">
        {children}
      </BaseCombobox.Chips>
    </BaseCombobox.InputGroup>
  );
}

export interface ComboboxChipOwnProps {
  /**
   * Show the button that removes it. Backspace removes the last chip either way.
   * @defaultValue true
   */
  showRemove?: boolean;
}

/** One chosen value in multiple mode. */
function ComboboxChip({ showRemove = true, className, children, ...props }: ComboboxChipOwnProps & BaseCombobox.Chip.Props) {
  return (
    <BaseCombobox.Chip
      data-slot="combobox-chip"
      className={merge(
        "flex h-6 max-w-full cursor-default items-center gap-1 rounded-md bg-secondary pr-0.5 pl-1.5 text-xs font-medium text-secondary-foreground select-none transition-[outline-color,box-shadow] duration-150 ease-out outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 pointer-coarse:h-8 pointer-coarse:text-sm",
        className,
      )}
      {...props}
    >
      <span className="truncate">{children}</span>
      {showRemove && (
        <BaseCombobox.ChipRemove
          data-slot="combobox-chip-remove"
          aria-label="Remove"
          className="flex size-5 shrink-0 items-center justify-center rounded-[4px] text-muted-foreground hover:bg-foreground/10 hover:text-foreground pointer-coarse:relative pointer-coarse:size-7 pointer-coarse:before:absolute pointer-coarse:before:-inset-2 [&_svg]:size-3"
        >
          <XIcon aria-hidden />
        </BaseCombobox.ChipRemove>
      )}
    </BaseCombobox.Chip>
  );
}

/** The input after the chips. */
function ComboboxChipsInput({ className, ...props }: BaseCombobox.Input.Props) {
  return (
    <BaseCombobox.Input
      data-slot="combobox-input"
      className={merge(
        cn("h-6 min-w-16 flex-1 border-0 bg-transparent px-1.5 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed pointer-coarse:h-8", fieldText),
        className,
      )}
      {...props}
    />
  );
}

export {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
};
