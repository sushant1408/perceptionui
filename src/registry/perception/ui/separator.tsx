import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { cn } from "@/registry/perception/lib/utils";

const base =
  "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch";

/** A 1px line between groups of content, horizontal by default. Set `orientation="vertical"` inside a row. */
function Separator({ className, ...props }: BaseSeparator.Props) {
  return (
    <BaseSeparator
      data-slot="separator"
      // A string stays a string, so a server component can render a Separator: functions can't cross
      // to Base UI's client Separator. Only a function className is resolved against the state.
      className={typeof className === "function" ? (state) => cn(base, className(state)) : cn(base, className)}
      {...props}
    />
  );
}

export { Separator };
