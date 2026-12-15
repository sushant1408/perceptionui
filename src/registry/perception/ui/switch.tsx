"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { cn } from "@/registry/perception/lib/utils";

const sizes = {
  sm: { track: "h-4 w-7", thumb: "size-3 data-checked:translate-x-3" },
  default: { track: "h-5 w-9", thumb: "size-4 data-checked:translate-x-4" },
} as const;

export interface SwitchOwnProps {
  /**
   * 36 x 20px by default; `sm` is 28 x 16px for dense settings. Both get a 44px hit area on touch.
   * @remarks `"sm" | "default"`
   * @defaultValue "default"
   */
  size?: keyof typeof sizes;
}

/** An on/off setting that takes effect at once. Put it in a label with its text, so the whole row toggles it. */
function Switch({ size = "default", className, ...props }: SwitchOwnProps & BaseSwitch.Root.Props) {
  return (
    <BaseSwitch.Root
      data-slot="switch"
      data-size={size}
      className={(state) =>
        cn(
          "relative inline-flex shrink-0 touch-manipulation items-center rounded-full bg-input p-0.5 transition-[background-color,outline-color,box-shadow] duration-150 ease-out data-checked:bg-primary",
          "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
          "data-invalid:ring-1 data-invalid:ring-destructive aria-invalid:ring-1 aria-invalid:ring-destructive data-invalid:focus-visible:ring-2 data-invalid:focus-visible:outline-destructive data-invalid:focus-visible:ring-destructive/20 aria-invalid:focus-visible:ring-2 aria-invalid:focus-visible:outline-destructive aria-invalid:focus-visible:ring-destructive/20",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50",
          // The look stays small; on touch an invisible 44px square takes the tap.
          "pointer-coarse:before:absolute pointer-coarse:before:top-1/2 pointer-coarse:before:left-1/2 pointer-coarse:before:h-11 pointer-coarse:before:w-11 pointer-coarse:before:-translate-1/2",
          sizes[size].track,
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      <BaseSwitch.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block rounded-full bg-background shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-[translate] duration-150 ease-out motion-reduce:transition-none",
          sizes[size].thumb,
        )}
      />
    </BaseSwitch.Root>
  );
}

export { Switch };
