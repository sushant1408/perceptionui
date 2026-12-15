"use client";

import { Progress as BaseProgress } from "@base-ui/react/progress";
import { cn } from "@/registry/perception/lib/utils";

/** Base UI parts take a className string or a function of their state; this resolves both before merging. */
type StateClassName<State> = string | ((state: State) => string | undefined) | undefined;
const merge =
  <State,>(base: string, className: StateClassName<State>) =>
  (state: State) =>
    cn(base, typeof className === "function" ? className(state) : className);

/**
 * How far a task has got. Put a `ProgressLabel` and a `ProgressValue` inside; the bar follows them.
 * Pass `value={null}` while the amount is unknown. Set `locale` so the number reads the same on the
 * server and in the browser.
 */
function Progress({ className, children, ...props }: BaseProgress.Root.Props) {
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

/** The formatted value, such as "66%". Screen readers get it from the bar itself, so it is hidden from them. */
function ProgressValue({ className, ...props }: BaseProgress.Value.Props) {
  return (
    <BaseProgress.Value
      data-slot="progress-value"
      className={merge("ms-auto text-sm text-muted-foreground tabular-nums", className)}
      {...props}
    />
  );
}

export { Progress, ProgressLabel, ProgressValue };
