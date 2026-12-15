import type { ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

export interface AspectRatioOwnProps {
  /** Width divided by height, such as `16 / 9`. */
  ratio: number;
}

/**
 * A box that keeps a width-to-height ratio at any width, so media inside it never shifts the
 * layout while it loads. Give its child `size-full object-cover`.
 */
function AspectRatio({ ratio, className, style, ...props }: AspectRatioOwnProps & ComponentProps<"div">) {
  return (
    <div
      data-slot="aspect-ratio"
      style={{ aspectRatio: ratio, ...style }}
      className={cn("relative w-full overflow-hidden", className)}
      {...props}
    />
  );
}

export { AspectRatio };
