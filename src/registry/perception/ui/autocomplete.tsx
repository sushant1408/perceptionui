"use client";

import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete";
import { XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/registry/perception/lib/utils";

type ClassName<State> = string | ((state: State) => string | undefined) | undefined;

function merge<State>(base: string, className: ClassName<State>) {
  return (state: State) => cn(base, typeof className === "function" ? className(state) : className);
}

/**
 * A text field that suggests values as you type. Unlike Combobox, the text itself is the value: a
 * suggestion fills it in, and anything typed is kept.
 */
// Base UI's Root, as is: its typing changes with flat or grouped items, which a wrapper would lose.
const Autocomplete = BaseAutocomplete.Root;

/** The field look, the same as Combobox's. */
const field = cn(
  "relative flex w-full min-w-0 items-center rounded-lg border border-input bg-transparent transition-[border-color] duration-150 ease-out",
  "not-has-[[data-slot=autocomplete-input]:disabled]:not-has-[[data-slot=autocomplete-input][aria-invalid=true]]:hover:border-foreground/25",
  "has-[[data-slot=autocomplete-input]:focus-visible]:outline-1 has-[[data-slot=autocomplete-input]:focus-visible]:-outline-offset-1 has-[[data-slot=autocomplete-input]:focus-visible]:outline-ring has-[[data-slot=autocomplete-input]:focus-visible]:ring-2 has-[[data-slot=autocomplete-input]:focus-visible]:ring-ring/20",
  "has-[[data-slot=autocomplete-input][aria-invalid=true]]:border-destructive has-[[data-slot=autocomplete-input][data-invalid]]:border-destructive has-[[data-slot=autocomplete-input][aria-invalid=true]:focus-visible]:outline-destructive has-[[data-slot=autocomplete-input][aria-invalid=true]:focus-visible]:ring-destructive/20 has-[[data-slot=autocomplete-input][data-invalid]:focus-visible]:outline-destructive has-[[data-slot=autocomplete-input][data-invalid]:focus-visible]:ring-destructive/20",
  "has-[[data-slot=autocomplete-input]:disabled]:cursor-not-allowed has-[[data-slot=autocomplete-input]:disabled]:opacity-50",
);

export interface AutocompleteInputOwnProps {
  /**
   * Show a button that clears the text. It appears once there is some.
   * @defaultValue false
   */
  showClear?: boolean;
  /** An icon or text before the input, like a search icon or a spinner while results load. */
  children?: ReactNode;
}

/** The field to type in. It looks like an Input; `className` sizes the whole field. */
function AutocompleteInput({
  showClear = false,
  className,
  children,
  ...props
}: AutocompleteInputOwnProps & Omit<BaseAutocomplete.Input.Props, "children">) {
  return (
    <BaseAutocomplete.InputGroup
      data-slot="autocomplete-input-group"
      className={merge(cn(field, "h-8 pointer-coarse:h-11"), className as ClassName<BaseAutocomplete.InputGroup.State>)}
    >
      {children && (
        <span
          data-slot="autocomplete-addon"
          className="flex shrink-0 items-center pl-2.5 text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
        >
          {children}
        </span>
      )}
      <BaseAutocomplete.Input
        data-slot="autocomplete-input"
        className={cn(
          "h-full min-w-0 flex-1 border-0 bg-transparent px-2.5 text-[length:var(--field-text,1rem)] outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed pointer-fine:[--field-text:0.875rem]",
          children && "pl-2",
          showClear && "pr-1",
        )}
        {...props}
      />
      {showClear && (
        <span className="flex shrink-0 items-center pr-1">
          <BaseAutocomplete.Clear
            data-slot="autocomplete-clear"
            aria-label="Clear"
            className="relative flex size-6 shrink-0 touch-manipulation items-center justify-center rounded-[4px] text-muted-foreground transition-[background-color,color] duration-150 ease-out before:absolute before:inset-x-0 before:-inset-y-1.5 hover:bg-accent hover:text-foreground focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 pointer-coarse:size-8 [&_svg]:size-4"
          >
            <XIcon aria-hidden />
          </BaseAutocomplete.Clear>
        </span>
      )}
    </BaseAutocomplete.InputGroup>
  );
}

export interface AutocompleteContentOwnProps {
  /**
   * Which side of the field it opens on. It flips when there isn't room.
   * @remarks `"top" | "right" | "bottom" | "left"`
   * @defaultValue "bottom"
   */
  side?: BaseAutocomplete.Positioner.Props["side"];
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
  align?: BaseAutocomplete.Positioner.Props["align"];
}

/** The popup holding the suggestions. It fades in, at least as wide as the field. */
function AutocompleteContent({
  side = "bottom",
  sideOffset = 4,
  align = "start",
  className,
  ...props
}: AutocompleteContentOwnProps & BaseAutocomplete.Popup.Props) {
  return (
    <BaseAutocomplete.Portal>
      <BaseAutocomplete.Positioner side={side} sideOffset={sideOffset} align={align} className="z-50 outline-none">
        <BaseAutocomplete.Popup
          data-slot="autocomplete-content"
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
      </BaseAutocomplete.Positioner>
    </BaseAutocomplete.Portal>
  );
}

/** The scrolling list of suggestions. Pass a function of each item. */
function AutocompleteList({ className, ...props }: BaseAutocomplete.List.Props) {
  return (
    <BaseAutocomplete.List
      data-slot="autocomplete-list"
      className={merge("-mx-1 min-h-0 flex-1 scroll-py-1 overflow-y-auto overscroll-contain px-1 data-empty:hidden", className)}
      {...props}
    />
  );
}

/** One suggestion. Choosing it fills the input. */
function AutocompleteItem({ className, ...props }: BaseAutocomplete.Item.Props) {
  return (
    <BaseAutocomplete.Item
      data-slot="autocomplete-item"
      className={merge(
        cn(
          "relative flex h-8 w-full cursor-default items-center gap-2 rounded-lg px-2 text-sm outline-none select-none pointer-coarse:h-11 pointer-coarse:text-base",
          "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
          "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
        ),
        className,
      )}
      {...props}
    />
  );
}

/** Suggestions that belong together, under an AutocompleteLabel. */
function AutocompleteGroup(props: BaseAutocomplete.Group.Props) {
  return <BaseAutocomplete.Group data-slot="autocomplete-group" {...props} />;
}

/** A group's heading. */
function AutocompleteLabel({ className, ...props }: BaseAutocomplete.GroupLabel.Props) {
  return (
    <BaseAutocomplete.GroupLabel
      data-slot="autocomplete-label"
      className={merge("px-2 py-1.5 text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

/** Renders a group's items inside an AutocompleteGroup. */
function AutocompleteCollection(props: BaseAutocomplete.Collection.Props) {
  return <BaseAutocomplete.Collection {...props} />;
}

/** A line between groups. */
function AutocompleteSeparator({ className, ...props }: BaseAutocomplete.Separator.Props) {
  return <BaseAutocomplete.Separator data-slot="autocomplete-separator" className={merge("-mx-1 my-1 h-px bg-border", className)} {...props} />;
}

/** Shown in place of the list when nothing matches. */
function AutocompleteEmpty({ className, ...props }: BaseAutocomplete.Empty.Props) {
  return (
    <BaseAutocomplete.Empty
      data-slot="autocomplete-empty"
      className={merge("mx-auto max-w-[calc(var(--anchor-width)-0.5rem)] px-3 py-4 text-center text-sm text-balance text-muted-foreground empty:p-0", className)}
      {...props}
    />
  );
}

/** A polite live region for "Searching..." and result counts, read out as they change. */
function AutocompleteStatus({ className, ...props }: BaseAutocomplete.Status.Props) {
  return (
    <BaseAutocomplete.Status
      data-slot="autocomplete-status"
      className={merge("flex max-w-[calc(var(--anchor-width)-0.5rem)] items-center gap-2 px-2 py-1.5 text-xs text-balance text-muted-foreground empty:p-0", className)}
      {...props}
    />
  );
}

export {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
  AutocompleteSeparator,
  AutocompleteStatus,
};
