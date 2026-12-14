import { LoaderCircle } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

/** A loading indicator. Announced as "Loading"; it stops turning when reduced motion is on. */
function Spinner({ className, ...props }: ComponentProps<"svg">) {
  return (
    <LoaderCircle
      role="status"
      aria-label="Loading"
      data-slot="spinner"
      className={cn("size-4 shrink-0 animate-spin motion-reduce:animate-none", className)}
      {...props}
    />
  );
}

export { Spinner };
