import type { ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

/**
 * A space with nothing in it yet: what belongs here, why it's empty, and the action that fills it.
 * Add `border` for a dashed outline.
 */
function Empty({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-6 rounded-xl border-dashed p-6 text-center text-balance md:p-12",
        className,
      )}
      {...props}
    />
  );
}

function EmptyHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="empty-header" className={cn("flex max-w-sm flex-col items-center gap-2", className)} {...props} />;
}

const mediaVariants = {
  default: "bg-transparent",
  icon: "flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground [&_svg]:size-6",
} as const;

export interface EmptyMediaOwnProps {
  /**
   * `icon` sets an icon in a 40px muted tile. `default` leaves the media as it is, for avatars or an illustration.
   * @remarks `"default" | "icon"`
   * @defaultValue "default"
   */
  variant?: keyof typeof mediaVariants;
}

function EmptyMedia({ variant = "default", className, ...props }: EmptyMediaOwnProps & ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-media"
      data-variant={variant}
      className={cn("mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0", mediaVariants[variant], className)}
      {...props}
    />
  );
}

function EmptyTitle({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="empty-title" className={cn("text-lg font-medium tracking-tight", className)} {...props} />;
}

function EmptyDescription({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        "text-sm text-pretty text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a]:transition-colors [&>a]:duration-150 [&>a:hover]:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

function EmptyContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn("flex w-full max-w-sm min-w-0 flex-col items-center gap-4 text-sm text-balance", className)}
      {...props}
    />
  );
}

export { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle };
