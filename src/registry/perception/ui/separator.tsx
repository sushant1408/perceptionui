import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { cn } from "@/registry/perception/lib/utils";

export interface SeparatorOwnProps {
  /**
   * How the line is drawn: a solid line, 4px dashes, or 1px dots, each 1px thick.
   * @remarks `"solid" | "dashed" | "dotted"`
   * @defaultValue "solid"
   */
  variant?: "solid" | "dashed" | "dotted";
}

type SeparatorProps = SeparatorOwnProps & BaseSeparator.Props;

const shape =
  "shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch";

/** Dashes and dots are a repeating gradient along the line, so they stay crisp at 1px in both orientations. */
const variants = {
  solid: "bg-border",
  dashed:
    "data-[orientation=horizontal]:bg-[repeating-linear-gradient(to_right,var(--color-border)_0_4px,transparent_4px_7px)] data-[orientation=vertical]:bg-[repeating-linear-gradient(to_bottom,var(--color-border)_0_4px,transparent_4px_7px)]",
  dotted:
    "data-[orientation=horizontal]:bg-[repeating-linear-gradient(to_right,var(--color-border)_0_1px,transparent_1px_4px)] data-[orientation=vertical]:bg-[repeating-linear-gradient(to_bottom,var(--color-border)_0_1px,transparent_1px_4px)]",
};

/** A 1px line between groups of content, horizontal by default. Set `orientation="vertical"` inside a row. */
function Separator({ variant = "solid", className, ...props }: SeparatorProps) {
  const base = cn(shape, variants[variant]);
  return (
    <BaseSeparator
      data-slot="separator"
      data-variant={variant}
      // A string stays a string, so a server component can render a Separator: functions can't cross
      // to Base UI's client Separator. Only a function className is resolved against the state.
      className={typeof className === "function" ? (state) => cn(base, className(state)) : cn(base, className)}
      {...props}
    />
  );
}

export { Separator };
