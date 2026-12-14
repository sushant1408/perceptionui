"use client";

import { Slider as BaseSlider } from "@base-ui/react/slider";
import { cn } from "@/registry/perception/lib/utils";

export interface SliderOwnProps {
  /**
   * An accessible name for each thumb, in order, like `["Minimum price", "Maximum price"]`. A single
   * slider named by a `SliderLabel` doesn't need one.
   */
  thumbLabels?: readonly string[];
}

/**
 * One value, or a range with a thumb per value. Put a `SliderLabel` and a `SliderValue` inside as
 * children; the track follows them.
 */
function Slider({
  thumbLabels,
  value,
  defaultValue,
  step = 1,
  largeStep,
  className,
  children,
  ...props
}: SliderOwnProps & BaseSlider.Root.Props) {
  const current = value ?? defaultValue;
  const thumbs = Array.isArray(current) ? current.length : 1;

  return (
    <BaseSlider.Root
      step={step}
      // Page Up and Page Down move ten steps. Base UI's default is ten units, which is one step on a
      // slider counting in tens and the whole track on one running from 0 to 1.
      largeStep={largeStep ?? step * 10}
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      className={(state) =>
        cn(
          "flex w-full flex-col gap-2 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-disabled:opacity-50",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      {children}
      <BaseSlider.Control
        data-slot="slider-control"
        className={cn(
          "relative flex h-5 w-full touch-pan-y items-center select-none pointer-coarse:h-11",
          "data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-32 data-[orientation=vertical]:w-5 data-[orientation=vertical]:touch-pan-x data-[orientation=vertical]:flex-col data-[orientation=vertical]:pointer-coarse:w-11",
          "data-disabled:cursor-not-allowed",
        )}
      >
        <BaseSlider.Track
          data-slot="slider-track"
          className="relative h-1 w-full grow rounded-full bg-input data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1"
        >
          <BaseSlider.Indicator data-slot="slider-range" className="rounded-full bg-primary" />
          {Array.from({ length: thumbs }, (_, index) => (
            <BaseSlider.Thumb
              key={index}
              data-slot="slider-thumb"
              index={Array.isArray(current) ? index : undefined}
              aria-label={thumbLabels?.[index]}
              className={cn(
                "block size-4 rounded-full border border-primary bg-background shadow-sm transition-[scale,box-shadow] duration-150 ease-out",
                "has-[:focus-visible]:outline-1 has-[:focus-visible]:-outline-offset-1 has-[:focus-visible]:outline-ring has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/20",
                "data-dragging:scale-110 motion-reduce:transition-none motion-reduce:data-dragging:scale-100",
                // On touch an invisible 44px circle takes the drag; the thumb itself stays small.
                "pointer-coarse:before:absolute pointer-coarse:before:top-1/2 pointer-coarse:before:left-1/2 pointer-coarse:before:size-11 pointer-coarse:before:-translate-1/2 pointer-coarse:before:rounded-full",
                "data-disabled:cursor-not-allowed",
              )}
            />
          ))}
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}

/** The slider's name, linked to it for screen readers. */
function SliderLabel({ className, ...props }: BaseSlider.Label.Props) {
  return (
    <BaseSlider.Label
      data-slot="slider-label"
      className={(state) =>
        cn("text-sm leading-5 font-medium", typeof className === "function" ? className(state) : className)
      }
      {...props}
    />
  );
}

/** The current value, live as the thumb moves. A range reads "25 - 50". */
function SliderValue({ className, children, ...props }: BaseSlider.Value.Props) {
  return (
    <BaseSlider.Value
      data-slot="slider-value"
      className={(state) =>
        cn(
          "text-sm text-muted-foreground tabular-nums",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      {children ?? ((formattedValues: readonly string[]) => formattedValues.join(" - "))}
    </BaseSlider.Value>
  );
}

export { Slider, SliderLabel, SliderValue };
