"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { type ComponentProps, createContext, useContext } from "react";
import { cn } from "@/registry/perception/lib/utils";

/** True inside an ItemGroup, so each Item can take its place in the list. */
const InGroup = createContext(false);

const variants = {
  default: "bg-transparent",
  outline: "border-border",
  muted: "bg-muted/50",
} as const;

const sizes = {
  default: "gap-4 p-4",
  sm: "gap-2.5 px-4 py-3",
  xs: "gap-2 px-3 py-2",
} as const;

export interface ItemOwnProps {
  /**
   * `outline` draws a border, `muted` fills the row. `default` has neither, for rows in a group.
   * @remarks `"default" | "outline" | "muted"`
   * @defaultValue "default"
   */
  variant?: keyof typeof variants;
  /**
   * How much room the row takes.
   * @remarks `"default" | "sm" | "xs"`
   * @defaultValue "default"
   */
  size?: keyof typeof sizes;
}

/**
 * One row of content: media, a title and description, and actions. Pass a link to `render` to make
 * the whole row the link; it then brightens on hover.
 */
function Item({ variant = "default", size = "default", className, render, ...props }: ItemOwnProps & useRender.ComponentProps<"div">) {
  const inGroup = useContext(InGroup);
  const element = useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        role: inGroup && !render ? "listitem" : undefined,
        className: cn(
          "group/item flex flex-wrap items-center rounded-lg border border-transparent text-sm transition-[background-color,border-color,outline-color,box-shadow] duration-150 ease-out",
          "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
          "[a&]:hover:bg-accent/50",
          variants[variant],
          sizes[size],
          className,
        ),
      },
      props,
    ),
    state: { slot: "item", variant, size },
  });
  // A link keeps its link role; the list item role goes on a wrapper around it.
  return inGroup && render ? (
    <div role="listitem" className="flex flex-col">
      {element}
    </div>
  ) : (
    element
  );
}

/** Rows that belong together, announced as a list. */
function ItemGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <InGroup.Provider value>
      <div role="list" data-slot="item-group" className={cn("group/item-group flex flex-col", className)} {...props} />
    </InGroup.Provider>
  );
}

/** A hairline between rows in a group. Decorative, so the group stays a clean list. */
function ItemSeparator({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="item-separator" aria-hidden="true" className={cn("h-px w-full shrink-0 bg-border", className)} {...props} />;
}

const mediaVariants = {
  default: "bg-transparent",
  icon: "size-8 rounded-md border bg-muted [&_svg:not([class*='size-'])]:size-4",
  image:
    "size-10 overflow-hidden rounded-md [&_img]:size-full [&_img]:rounded-md [&_img]:object-cover [&_img]:outline-1 [&_img]:-outline-offset-1 [&_img]:outline-black/10 dark:[&_img]:outline-white/10",
} as const;

export interface ItemMediaOwnProps {
  /**
   * `icon` sets an icon in a 32px bordered tile; `image` crops a picture to a 40px rounded square.
   * `default` leaves what's inside as it is, for an avatar.
   * @remarks `"default" | "icon" | "image"`
   * @defaultValue "default"
   */
  variant?: keyof typeof mediaVariants;
}

function ItemMedia({ variant = "default", className, ...props }: ItemMediaOwnProps & ComponentProps<"div">) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      className={cn(
        "flex shrink-0 items-center justify-center gap-2 group-has-data-[slot=item-description]/item:self-start group-has-data-[slot=item-description]/item:translate-y-0.5 [&_svg]:pointer-events-none",
        mediaVariants[variant],
        className,
      )}
      {...props}
    />
  );
}

function ItemContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="item-content" className={cn("flex min-w-0 flex-1 flex-col gap-1", className)} {...props} />;
}

function ItemTitle({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="item-title" className={cn("flex w-fit items-center gap-2 leading-snug font-medium", className)} {...props} />;
}

function ItemDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn(
        "line-clamp-2 text-sm leading-normal text-pretty text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

function ItemActions({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="item-actions" className={cn("flex items-center gap-2", className)} {...props} />;
}

/** A full-width row above the item's content, such as a cover image. */
function ItemHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="item-header" className={cn("flex basis-full items-center justify-between gap-2", className)} {...props} />;
}

function ItemFooter({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="item-footer" className={cn("flex basis-full items-center justify-between gap-2", className)} {...props} />;
}

export {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
};
