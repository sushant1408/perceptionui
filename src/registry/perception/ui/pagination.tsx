import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react";
import type { ComponentProps } from "react";
import { buttonVariants, type ButtonProps } from "@/registry/perception/ui/button";
import { cn } from "@/registry/perception/lib/utils";

/** A row of page links. Labelled "pagination" for screen readers. */
function Pagination({ className, ...props }: ComponentProps<"nav">) {
  return (
    <nav
      data-slot="pagination"
      aria-label="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  );
}

/** The list of pages. It wraps onto a second line rather than overflowing a narrow screen. */
function PaginationContent({ className, ...props }: ComponentProps<"ul">) {
  return <ul data-slot="pagination-content" className={cn("flex flex-wrap items-center justify-center gap-1", className)} {...props} />;
}

function PaginationItem(props: ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />;
}

export interface PaginationLinkOwnProps {
  /** The current page: outlined, and marked with `aria-current="page"`. */
  isActive?: boolean;
  /**
   * The Button size the link takes.
   * @defaultValue "icon"
   */
  size?: ButtonProps["size"];
}

/**
 * A link to one page, styled like a ghost Button. `render` swaps the anchor for your router's link.
 * On touch screens it grows to at least 44px, since neighbors sit too close for a hidden hit area.
 */
function PaginationLink({
  isActive,
  size = "icon",
  render,
  className,
  ...props
}: PaginationLinkOwnProps & useRender.ComponentProps<"a">) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        "aria-current": isActive ? "page" : undefined,
        className: cn(
          buttonVariants({ variant: isActive ? "outline" : "ghost", size }),
          "pointer-coarse:min-h-11 pointer-coarse:min-w-11",
          className,
        ),
      },
      props,
    ),
    state: { slot: "pagination-link" },
  });
}

type PaginationStepProps = Omit<PaginationLinkOwnProps, "size"> &
  useRender.ComponentProps<"a"> & {
    /** The visible label: "Previous" or "Next" by default. */
    text?: string;
  };

/** A link to the previous page, with a chevron. */
function PaginationPrevious({ text = "Previous", className, ...props }: PaginationStepProps) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="default"
      className={cn("pl-2", className)}
      {...props}
    >
      <ChevronLeft aria-hidden data-icon="inline-start" />
      <span>{text}</span>
    </PaginationLink>
  );
}

/** A link to the next page, with a chevron. */
function PaginationNext({ text = "Next", className, ...props }: PaginationStepProps) {
  return (
    <PaginationLink aria-label="Go to next page" size="default" className={cn("pr-2", className)} {...props}>
      <span>{text}</span>
      <ChevronRight aria-hidden data-icon="inline-end" />
    </PaginationLink>
  );
}

/** Pages left out of the row. Announced as "More pages". */
function PaginationEllipsis({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="pagination-ellipsis"
      className={cn("flex size-8 items-center justify-center text-muted-foreground", className)}
      {...props}
    >
      <Ellipsis aria-hidden className="size-4" />
      <span className="sr-only">More pages</span>
    </span>
  );
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};
