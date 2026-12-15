"use client";

import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { cn } from "@/registry/perception/lib/utils";

type ClassName<State> = string | ((state: State) => string | undefined) | undefined;

/** Merges our classes with a string className, or with what a className function returns. */
function merge<State>(base: string, className: ClassName<State>) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className);
}

/**
 * A section that opens and closes. Use `defaultOpen`, or `open` with `onOpenChange` to control it.
 * `disabled` keeps it as it is, including when the browser's find matches text inside.
 */
function Collapsible({ disabled, onOpenChange, ...props }: BaseCollapsible.Root.Props) {
  return (
    <BaseCollapsible.Root
      data-slot="collapsible"
      disabled={disabled}
      onOpenChange={(open, eventDetails) => {
        // Base UI opens a hidden-until-found panel on a find match without checking `disabled`.
        if (open && disabled) return eventDetails.cancel();
        onOpenChange?.(open, eventDetails);
      }}
      {...props}
    />
  );
}

/**
 * The button that opens and closes the content. Pass `render={<Button variant="ghost" />}` to make it
 * one of your buttons; it then keeps that button's look. Give an icon-only trigger an `aria-label`.
 */
function CollapsibleTrigger({ className, render, ...props }: BaseCollapsible.Trigger.Props) {
  return (
    <BaseCollapsible.Trigger
      data-slot="collapsible-trigger"
      render={render}
      className={
        render
          ? className
          : merge(
              "rounded-md outline-1 -outline-offset-1 outline-transparent transition-[outline-color,box-shadow] duration-150 ease-out focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
              className,
            )
      }
      {...props}
    />
  );
}

export interface CollapsibleContentOwnProps {
  /**
   * Keeps closed content in the page as `hidden="until-found"`, so the browser's find searches it and
   * opens the section on a match. Base UI's own default is `false`.
   * @defaultValue true
   */
  hiddenUntilFound?: boolean;
}

/**
 * The content that opens and closes. The height eases open while the content fades in and rises 4px
 * behind it; on close the content leaves first. Closed content stays in the page as
 * `hidden="until-found"`, so the browser's find searches it and opens the section on a match.
 */
function CollapsibleContent({
  hiddenUntilFound = true,
  className,
  children,
  ...props
}: CollapsibleContentOwnProps & BaseCollapsible.Panel.Props) {
  return (
    <BaseCollapsible.Panel
      data-slot="collapsible-content"
      hiddenUntilFound={hiddenUntilFound}
      // Reaches 4px past each side with 4px of padding, so a focused child keeps its whole 2px glow.
      className={merge(
        "group/glide h-(--collapsible-panel-height) -mx-1 overflow-hidden px-1 transition-[height] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-starting-style:h-0 data-ending-style:h-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <div
        data-slot="collapsible-content-inner"
        className="transition-[opacity,translate] ease-[cubic-bezier(0.32,0.72,0,1)] [transition-duration:180ms,240ms] [transition-delay:75ms,30ms] group-data-starting-style/glide:opacity-0 group-data-ending-style/glide:opacity-0 motion-safe:group-data-starting-style/glide:-translate-y-1 motion-safe:group-data-ending-style/glide:-translate-y-1 group-data-ending-style/glide:[transition-duration:120ms] group-data-ending-style/glide:[transition-delay:0ms] motion-reduce:[transition-duration:150ms] motion-reduce:[transition-delay:0ms]"
      >
        {children}
      </div>
    </BaseCollapsible.Panel>
  );
}

export { Collapsible, CollapsibleContent, CollapsibleTrigger };
