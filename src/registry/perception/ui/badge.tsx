import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@/registry/perception/lib/utils";

const variants = {
  default: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  // Tinted, like the destructive Button: white on the destructive color is below AA in dark mode.
  destructive: "bg-destructive/15 text-destructive",
  outline: "border border-input text-foreground",
} as const;

export interface BadgeOwnProps {
  /**
   * `default` is the Acid fill for something new or important; `secondary` and `outline` are quieter;
   * `destructive` flags a problem.
   * @remarks `"default" | "secondary" | "destructive" | "outline"`
   * @defaultValue "default"
   */
  variant?: keyof typeof variants;
}

/** A short status or category label. Renders a span, or the element you pass to `render`. */
function Badge({ variant = "default", className, render, ...props }: BadgeOwnProps & useRender.ComponentProps<"span">) {
  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(
      {
        className: cn(
          "inline-flex h-5 w-fit shrink-0 items-center gap-1 rounded-md px-2 text-xs font-medium whitespace-nowrap transition-[background-color,color] duration-150 ease-out [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-3",
          variants[variant],
          className,
        ),
      },
      props,
    ),
    state: { slot: "badge", variant },
  });
}

export { Badge };
