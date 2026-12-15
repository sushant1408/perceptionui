import type { ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

/**
 * A placeholder shaped like the content that is loading. Size and shape it with `className` to match
 * the loaded content, so nothing shifts when it arrives. It pulses gently, and stands still when the
 * user asks for reduced motion.
 */
function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      data-slot="skeleton"
      className={cn("rounded-md bg-muted motion-safe:animate-pulse", className)}
      {...props}
    />
  );
}

export { Skeleton };
