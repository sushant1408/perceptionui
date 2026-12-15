"use client";

import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/registry/perception/lib/utils";

type ClassName<State> = string | ((state: State) => string | undefined) | undefined;

/** Merges our classes with a string className, or with what a className function returns. */
function merge<State>(base: string, className: ClassName<State>) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className);
}

export interface AccordionOwnProps {
  /**
   * Keeps closed answers in the page as `hidden="until-found"`, so the browser's find searches them
   * and opens the item on a match. Base UI's own default is `false`.
   * @defaultValue true
   */
  hiddenUntilFound?: boolean;
}

/**
 * A stack of sections that open and close. One at a time by default; `multiple` lets several stay
 * open. `defaultValue` takes the values of the items open at first.
 */
function Accordion({
  hiddenUntilFound = true,
  disabled,
  onValueChange,
  className,
  ...props
}: AccordionOwnProps & BaseAccordion.Root.Props) {
  return (
    <BaseAccordion.Root
      data-slot="accordion"
      hiddenUntilFound={hiddenUntilFound}
      disabled={disabled}
      onValueChange={(value, eventDetails) => {
        // Base UI opens a hidden-until-found item on a find match without checking `disabled`.
        if (disabled) return eventDetails.cancel();
        onValueChange?.(value, eventDetails);
      }}
      className={merge("flex w-full flex-col", className)}
      {...props}
    />
  );
}

/**
 * One section: a trigger and its content. Give it a `value`; `disabled` keeps it shut, including when
 * the browser's find matches text inside.
 */
function AccordionItem({ disabled, onOpenChange, className, ...props }: BaseAccordion.Item.Props) {
  return (
    <BaseAccordion.Item
      data-slot="accordion-item"
      disabled={disabled}
      onOpenChange={(open, eventDetails) => {
        // Base UI opens a hidden-until-found item on a find match without checking `disabled`.
        if (open && disabled) return eventDetails.cancel();
        onOpenChange?.(open, eventDetails);
      }}
      className={merge("border-b last:border-b-0", className)}
      {...props}
    />
  );
}

/** The question: a button inside a heading, with a chevron that turns as the section opens. */
export interface AccordionTriggerOwnProps {
  /**
   * The icon at the end of the heading. The default chevron turns as the panel opens; your own icon
   * stays still unless you pass `openIcon` too. `null` shows no icon.
   */
  icon?: React.ReactNode;
  /** Swapped in for `icon` while the panel is open, with a quarter turn and a fade. For a plus and a minus. */
  openIcon?: React.ReactNode;
}

const iconBox = "pointer-events-none inline-flex size-4 shrink-0 translate-y-0.5 text-muted-foreground [&>svg]:size-4";
const swap = "absolute inset-0 transition-[opacity,rotate] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";

function AccordionTrigger({
  className,
  children,
  icon,
  openIcon,
  ...props
}: AccordionTriggerOwnProps & BaseAccordion.Trigger.Props) {
  let end: React.ReactNode = null;
  if (icon === undefined) {
    end = (
      <ChevronDown
        aria-hidden
        className="pointer-events-none size-4 shrink-0 translate-y-0.5 text-muted-foreground transition-[rotate] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-data-panel-open/accordion-trigger:rotate-180 motion-reduce:transition-none"
      />
    );
  } else if (icon !== null && openIcon === undefined) {
    end = (
      <span data-slot="accordion-icon" aria-hidden className={iconBox}>
        {icon}
      </span>
    );
  } else if (icon !== null) {
    end = (
      <span data-slot="accordion-icon" aria-hidden className={cn(iconBox, "relative")}>
        <span
          data-slot="accordion-icon-closed"
          className={cn(swap, "group-data-panel-open/accordion-trigger:opacity-0 group-data-panel-open/accordion-trigger:rotate-90")}
        >
          {icon}
        </span>
        <span
          data-slot="accordion-icon-open"
          className={cn(swap, "opacity-0 -rotate-90 group-data-panel-open/accordion-trigger:opacity-100 group-data-panel-open/accordion-trigger:rotate-0")}
        >
          {openIcon}
        </span>
      </span>
    );
  }

  return (
    <BaseAccordion.Header data-slot="accordion-header" className="flex">
      <BaseAccordion.Trigger
        data-slot="accordion-trigger"
        className={merge(
          "group/accordion-trigger flex flex-1 cursor-pointer items-start justify-between gap-4 rounded-lg py-4 text-start text-sm font-medium underline-offset-4 hover:underline data-disabled:cursor-not-allowed data-disabled:no-underline data-disabled:opacity-50 transition-[outline-color,box-shadow] duration-150 ease-out outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
          className,
        )}
        {...props}
      >
        {/* The heading's own content in one row, so an icon you put first sits on the left. */}
        <span
          data-slot="accordion-trigger-label"
          className="flex flex-1 items-start gap-2.5 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:translate-y-0.5 [&>svg]:text-muted-foreground"
        >
          {children}
        </span>
        {end}
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  );
}

/** The answer. It eases open while the text fades in and rises 4px behind it; on close the text leaves first. */
function AccordionContent({ className, children, ...props }: BaseAccordion.Panel.Props) {
  return (
    <BaseAccordion.Panel
      data-slot="accordion-content"
      // Reaches 4px past each side with 4px of padding, so a focused child keeps its whole 2px glow.
      className={merge(
        "group/glide h-(--accordion-panel-height) -mx-1 overflow-hidden px-1 transition-[height] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-starting-style:h-0 data-ending-style:h-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <div
        data-slot="accordion-content-inner"
        className="pb-4 text-sm [&_a]:underline [&_a]:underline-offset-4 [&_p:not(:last-child)]:mb-3 transition-[opacity,translate] ease-[cubic-bezier(0.32,0.72,0,1)] [transition-duration:180ms,240ms] [transition-delay:75ms,30ms] group-data-starting-style/glide:opacity-0 group-data-ending-style/glide:opacity-0 motion-safe:group-data-starting-style/glide:-translate-y-1 motion-safe:group-data-ending-style/glide:-translate-y-1 group-data-ending-style/glide:[transition-duration:120ms] group-data-ending-style/glide:[transition-delay:0ms] motion-reduce:[transition-duration:150ms] motion-reduce:[transition-delay:0ms]"
      >
        {children}
      </div>
    </BaseAccordion.Panel>
  );
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
