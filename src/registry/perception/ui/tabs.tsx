"use client";

import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { Children, createContext, isValidElement, useContext, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/registry/perception/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";

type ClassName<State> = string | ((state: State) => string | undefined) | undefined;

/** Merges our classes with a string className, or with what a className function returns. */
function merge<State>(base: string, className: ClassName<State>) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className);
}

/** A set of panels with one shown at a time, switched by the tabs in a `TabsList`. */
function Tabs({ className, ...props }: BaseTabs.Root.Props) {
  return (
    <BaseTabs.Root
      data-slot="tabs"
      className={merge("group/tabs flex gap-2 data-[orientation=horizontal]:flex-col", className)}
      {...props}
    />
  );
}

const lists = {
  default:
    "h-8 w-fit rounded-lg bg-muted p-[3px] text-muted-foreground group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col pointer-coarse:h-auto",
  line: "h-8 w-fit gap-1 rounded-none bg-transparent p-0 text-muted-foreground border-b border-border group-data-[orientation=vertical]/tabs:flex-col group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:border-b-0 group-data-[orientation=vertical]/tabs:border-e pointer-coarse:h-auto",
} as const;

const indicators = {
  // A raised pill: lighter than the track in light mode; in dark mode a light tint, which reads in any theme.
  default:
    "top-0 left-0 h-(--active-tab-height) w-(--active-tab-width) rounded-md bg-background shadow-[0_1px_2px_oklch(0_0_0/0.08),0_0_0_1px_oklch(0_0_0/0.04)] dark:bg-foreground/10 dark:shadow-none dark:ring-1 dark:ring-foreground/10",
  // A 2px bar on the list's edge: under the active tab, or at its end side when vertical.
  line: "-bottom-px left-0 h-0.5 w-(--active-tab-width) bg-foreground group-data-[orientation=vertical]/tabs:top-0 group-data-[orientation=vertical]/tabs:-right-px group-data-[orientation=vertical]/tabs:bottom-auto group-data-[orientation=vertical]/tabs:left-auto group-data-[orientation=vertical]/tabs:h-(--active-tab-height) group-data-[orientation=vertical]/tabs:w-0.5",
} as const;

export interface TabsListOwnProps {
  /**
   * `default` is a muted track with a raised pill under the active tab; `line` is a bare row with a bar under it.
   * @remarks `"default" | "line"`
   * @defaultValue "default"
   */
  variant?: keyof typeof lists;
  /**
   * `always` shows every tab's label; `active` shows only the active tab's, and the others show their
   * icon, with the label as a tooltip. Wrap each label in `TabsLabel`.
   * @remarks `"always" | "active"`
   * @defaultValue "always"
   */
  labels?: "always" | "active";
}

const TabsLabelsContext = createContext<"always" | "active">("always");

// The indicator's timing, so a label unfolds in step with the indicator sliding under it.
const slide = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none";

/**
 * The row of tabs. Arrow keys move between tabs and select them as they go (Home and End jump to the
 * ends); set `activateOnFocus={false}` to select with Enter or Space instead. One indicator slides to
 * the active tab.
 */
function TabsList({
  variant = "default",
  labels = "always",
  activateOnFocus = true,
  className,
  children,
  ...props
}: TabsListOwnProps & BaseTabs.List.Props) {
  return (
    <BaseTabs.List
      data-slot="tabs-list"
      data-variant={variant}
      data-labels={labels}
      activateOnFocus={activateOnFocus}
      className={merge(cn("group/tabs-list relative inline-flex items-center", lists[variant]), className)}
      {...props}
    >
      <TabsLabelsContext.Provider value={labels}>{children}</TabsLabelsContext.Provider>
      <BaseTabs.Indicator
        data-slot="tabs-indicator"
        renderBeforeHydration
        className={cn(
          "absolute translate-x-(--active-tab-left) translate-y-(--active-tab-top) transition-[translate,width,height]",
          slide,
          indicators[variant],
        )}
      />
    </BaseTabs.List>
  );
}

const triggerClasses =
  "group/tabs-trigger relative z-10 inline-flex h-full flex-1 group-data-[labels=active]/tabs-list:flex-none cursor-pointer items-center justify-center gap-1.5 rounded-md px-1.5 text-sm font-medium whitespace-nowrap transition-[color,outline-color,box-shadow] duration-150 ease-out hover:text-foreground data-active:text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:text-muted-foreground group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start group-data-[orientation=vertical]/tabs:py-1.5 pointer-coarse:h-11 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20";

/** The text of a label, for the tooltip of a tab whose label is folded. */
function labelOf(children: ReactNode): ReactNode {
  const label = Children.toArray(children).find((child) => isValidElement(child) && child.type === TabsLabel);
  return isValidElement<{ children?: ReactNode }>(label) ? label.props.children : null;
}

/**
 * One tab. Give icon-only tabs an `aria-label`. In a `TabsList` with `labels="active"`, a tab whose
 * label is folded shows it as a tooltip.
 */
function TabsTrigger({ className, children, render, ...props }: BaseTabs.Tab.Props) {
  const labels = useContext(TabsLabelsContext);
  const label = labels === "active" && !render ? labelOf(children) : null;
  return (
    <BaseTabs.Tab
      data-slot="tabs-trigger"
      className={merge(triggerClasses, className)}
      render={
        label
          ? (tabProps, state) => (
              <Tooltip disabled={state.active}>
                <TooltipTrigger render={<button {...tabProps} />} />
                <TooltipContent>{label}</TooltipContent>
              </Tooltip>
            )
          : render
      }
      {...props}
    >
      {children}
    </BaseTabs.Tab>
  );
}

/**
 * A tab's label. With `labels="active"` on the list, it folds away on every tab but the active one,
 * and stays in the tab for screen readers.
 */
function TabsLabel({ className, children, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="tabs-label"
      className={cn(
        "grid grid-cols-[1fr] transition-[grid-template-columns,opacity,margin-inline-start]",
        slide,
        "group-data-[labels=active]/tabs-list:group-not-data-active/tabs-trigger:grid-cols-[0fr]",
        "group-data-[labels=active]/tabs-list:group-not-data-active/tabs-trigger:opacity-0",
        // Cancels the trigger's gap, so a folded tab is as wide as its icon and padding.
        "group-data-[labels=active]/tabs-list:group-not-data-active/tabs-trigger:-ms-1.5",
        className,
      )}
      {...props}
    >
      <span className="min-w-0 overflow-hidden">{children}</span>
    </span>
  );
}

/** The panel for one tab, shown while its tab is active. */
function TabsContent({ className, ...props }: BaseTabs.Panel.Props) {
  return (
    <BaseTabs.Panel
      data-slot="tabs-content"
      className={merge(
        "flex-1 rounded-lg text-sm transition-[outline-color,box-shadow] duration-150 ease-out outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
        className,
      )}
      {...props}
    />
  );
}

export { Tabs, TabsContent, TabsLabel, TabsList, TabsTrigger };
