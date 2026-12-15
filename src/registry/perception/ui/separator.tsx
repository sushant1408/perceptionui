import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { cn } from "@/registry/perception/lib/utils";

/** A 1px line between groups of content, horizontal by default. Set `orientation="vertical"` inside a row. */
function Separator({ className, ...props }: BaseSeparator.Props) {
  return (
    <BaseSeparator
      data-slot="separator"
      className={(state) =>
        cn(
          "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}

export { Separator };
