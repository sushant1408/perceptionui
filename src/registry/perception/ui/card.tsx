import type { ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

export interface CardOwnProps {
  /**
   * `sm` tightens the spacing between and around every part, for dense grids and side panels. For
   * any other spacing set `--card-spacing` with a class, such as `[--card-spacing:--spacing(6)]`.
   * @remarks `"default" | "sm"`
   * @defaultValue "default"
   */
  size?: "default" | "sm";
}

/** A container for one subject: a header, content and actions, on its own surface. */
function Card({ size = "default", className, ...props }: CardOwnProps & ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground ring-1 ring-foreground/10",
        "[--card-spacing:--spacing(4)] data-[size=sm]:[--card-spacing:--spacing(3)]",
        // A footer band and a leading image run to the card's edges.
        "has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 [&>img:first-child]:w-full [&>img:first-child]:object-cover",
        className,
      )}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid auto-rows-min items-start gap-1 px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto]",
        className,
      )}
      {...props}
    />
  );
}

function CardTitle({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-title" className={cn("text-base leading-snug font-medium", className)} {...props} />;
}

function CardDescription({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-description" className={cn("text-pretty text-muted-foreground", className)} {...props} />;
}

/** The header's top-right slot, for a link or a badge beside the title. */
function CardAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("px-(--card-spacing)", className)} {...props} />;
}

function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center border-t bg-muted/50 p-(--card-spacing)", className)}
      {...props}
    />
  );
}

export { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
