"use client";

import { Progress as BaseProgress } from "@base-ui/react/progress";
import { createContext, useContext } from "react";
import { cn } from "@/registry/perception/lib/utils";

/** Tells a ProgressValue whether it sits in a ring, so it can size itself and still let its className win. */
const ProgressVariantContext = createContext<"bar" | "circular">("bar");
const ProgressVariant = ProgressVariantContext.Provider;

/** Base UI parts take a className string or a function of their state; this resolves both before merging. */
type StateClassName<State> = string | ((state: State) => string | undefined) | undefined;
const merge =
  <State,>(base: string, className: StateClassName<State>) =>
  (state: State) =>
    cn(base, typeof className === "function" ? className(state) : className);

export interface ProgressOwnProps {
  /**
   * A bar across the row, or a 40px ring with whatever you put inside it in the middle.
   * @remarks `"bar" | "circular"`
   * @defaultValue "bar"
   */
  variant?: "bar" | "circular";
}

type ProgressProps = ProgressOwnProps & BaseProgress.Root.Props;

/** How much of the ring to draw, 0 to 100, from the value and its range. A quarter while it's unknown. */
function filled(value: number | null | undefined, min = 0, max = 100) {
  if (value == null) return 25;
  if (max <= min) return 100;
  return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
}

/**
 * How far a task has got. Put a `ProgressLabel` and a `ProgressValue` inside; the bar follows them.
 * Pass `value={null}` while the amount is unknown. Set `locale` so the number reads the same on the
 * server and in the browser. `variant="circular"` draws a ring and centres its children in it.
 */
function Progress({ variant = "bar", className, children, ...props }: ProgressProps) {
  if (variant === "circular") {
    const unknown = props.value == null;
    const amount = filled(props.value, props.min, props.max);
    return (
      <BaseProgress.Root
        data-slot="progress"
        data-variant="circular"
        className={merge(
          "relative inline-grid size-10 shrink-0 place-items-center *:col-start-1 *:row-start-1",
          className,
        )}
        {...props}
      >
        <svg
          data-slot="progress-circle"
          aria-hidden="true"
          viewBox="0 0 40 40"
          fill="none"
          className={cn(
            "size-full -rotate-90",
            unknown && "animate-spin [animation-duration:1000ms] motion-reduce:animate-none",
          )}
        >
          <circle data-slot="progress-circle-track" cx="20" cy="20" r="18.5" stroke="currentColor" strokeWidth="3" className="text-muted" />
          <circle
            data-slot="progress-circle-indicator"
            cx="20"
            cy="20"
            r="18.5"
            stroke="currentColor"
            strokeWidth="3"
            // A round cap on an empty ring would still paint a dot at the top.
            strokeLinecap={amount === 0 ? "butt" : "round"}
            pathLength="100"
            strokeDasharray="100 100"
            strokeDashoffset={100 - amount}
            className="text-primary transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none"
          />
        </svg>
        <ProgressVariant value="circular">{children}</ProgressVariant>
      </BaseProgress.Root>
    );
  }

  return (
    <BaseProgress.Root
      data-slot="progress"
      className={merge("flex w-full flex-wrap items-center gap-x-3 gap-y-2", className)}
      {...props}
    >
      {children}
      <BaseProgress.Track data-slot="progress-track" className="h-1 w-full overflow-hidden rounded-full bg-muted">
        <BaseProgress.Indicator
          data-slot="progress-indicator"
          className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out motion-reduce:transition-none data-indeterminate:mx-auto data-indeterminate:w-1/3 data-indeterminate:bg-primary/60 motion-safe:data-indeterminate:animate-pulse"
        />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}

function ProgressLabel({ className, ...props }: BaseProgress.Label.Props) {
  return <BaseProgress.Label data-slot="progress-label" className={merge("text-sm font-medium", className)} {...props} />;
}

/**
 * The formatted value, such as "66%". Screen readers get it from the bar itself, so it is hidden from
 * them. At the end of a bar's row, or small in the middle of a ring.
 */
function ProgressValue({ className, ...props }: BaseProgress.Value.Props) {
  const inRing = useContext(ProgressVariantContext) === "circular";
  return (
    <BaseProgress.Value
      data-slot="progress-value"
      className={merge(
        inRing ? "text-[11px] font-medium text-foreground tabular-nums" : "ms-auto text-sm text-muted-foreground tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

export { Progress, ProgressLabel, ProgressValue };
