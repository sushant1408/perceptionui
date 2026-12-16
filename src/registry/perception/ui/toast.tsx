"use client";

import { Toast as BaseToast } from "@base-ui/react/toast";
import { CircleCheckIcon, CircleXIcon, InfoIcon, TriangleAlertIcon, XIcon } from "lucide-react";
import { useEffect } from "react";
import { cn } from "@/registry/perception/lib/utils";
import { Button } from "@/registry/perception/ui/button";
import { Spinner } from "@/registry/perception/ui/spinner";

type Manager = ReturnType<typeof BaseToast.createToastManager>;
type AddOptions = Parameters<Manager["add"]>[0];
type PromiseOptions = Parameters<Manager["promise"]>[1];

/**
 * The defaults every toast gets: at least 6 seconds when it has an action, so there's time to reach
 * it (or never closing when the Toaster's `timeout` is 0), and errors announced before anything else.
 */
function toastDefaults(options: AddOptions, baseTimeout = 4000): AddOptions {
  const next = { ...options };
  if (next.timeout === undefined && next.actionProps) next.timeout = baseTimeout === 0 ? 0 : Math.max(6000, baseTimeout);
  if (next.priority === undefined && next.type === "error") next.priority = "high";
  return next;
}

type Stage = PromiseOptions["loading"];

/**
 * Each stage of a promise toast as options. A string becomes the title and clears the description,
 * so text from the loading stage never lingers; the error stage is announced first.
 */
function stage<T>(value: T, urgent = false): T {
  if (typeof value === "function") return ((result: unknown) => stage(value(result), urgent)) as T;
  if (typeof value === "string") return { title: value, description: undefined, ...(urgent && { priority: "high" }) } as T;
  if (urgent && value && typeof value === "object") return { ...value, priority: (value as Exclude<Stage, string>).priority ?? "high" } as T;
  return value;
}

/** The timeout each manager's Toaster uses, so action toasts can be given more. */
const baseTimeouts = new WeakMap<Manager, number>();

/**
 * A manager for a separate Toaster, like one placed elsewhere or in rich colors. Pass it to that
 * Toaster's `toastManager`, and call its `add`, `close`, `update` and `promise`.
 */
function createToastManager(): Manager {
  const manager = BaseToast.createToastManager();
  const wrapped: Manager = {
    ...manager,
    add: (options) => manager.add(toastDefaults(options, baseTimeouts.get(wrapped))),
    promise: (promise, options) =>
      manager.promise(promise, {
        ...options,
        loading: stage(options.loading),
        success: stage(options.success),
        error: stage(options.error, true),
      }),
  };
  return wrapped;
}

/** Shows toasts on the app's Toaster, from anywhere: `toast.add({ title: "Saved" })`. */
const toast = createToastManager();

const viewport = cn(
  "group/toaster fixed z-[100] w-[min(360px,calc(100vw_-_32px))] outline-none",
  "data-[position^=bottom]:bottom-[max(1rem,env(safe-area-inset-bottom))] data-[position^=top]:top-[max(1rem,env(safe-area-inset-top))]",
  "data-[position$=right]:right-4 data-[position$=left]:left-4 data-[position$=center]:left-1/2 data-[position$=center]:-translate-x-1/2",
);

const root = cn(
  "absolute inset-x-0 z-[calc(1000_-_var(--toast-index))] box-border rounded-[14px] bg-popover text-popover-foreground select-none",
  "shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_2px_4px_oklch(0_0_0/0.04),0_12px_32px_-8px_oklch(0_0_0/0.18)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.09),0_12px_32px_-8px_oklch(0_0_0/0.5)]",
  // The Deck: older toasts peek 12px and shrink 6% a step, at the front toast's height. Pointing at
  // or focusing the stack opens it to every toast at its own height, 12px apart.
  "[--scale:max(0,calc(1_-_var(--toast-index)*0.06))] [--height:var(--toast-frontmost-height,var(--toast-height))]",
  "[--rest:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)_+_var(--dir)*(var(--toast-index)*12px_+_(1_-_var(--scale))*var(--height))))_scale(var(--scale))]",
  "data-expanded:[--rest:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)_+_var(--dir)*(var(--toast-offset-y)_+_var(--toast-index)*12px)))]",
  "h-(--height) data-expanded:h-(--toast-height) [transform:var(--rest)]",
  // Bottom stacks rise from the bottom edge; top stacks hang from the top edge.
  "bottom-0 origin-bottom [--dir:-1] group-data-[position^=top]/toaster:top-0 group-data-[position^=top]/toaster:bottom-auto group-data-[position^=top]/toaster:origin-top group-data-[position^=top]/toaster:[--dir:1]",
  // A bridge across the gap, so the pointer can travel between open toasts without the stack closing.
  "after:absolute after:inset-x-0 after:top-full after:h-[13px] group-data-[position^=top]/toaster:after:top-auto group-data-[position^=top]/toaster:after:bottom-full",
  "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 transition-[transform,opacity,height,outline-color,box-shadow] duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] data-swiping:transition-none",
  "data-starting-style:[transform:translateY(calc(var(--dir)*-150%))]",
  "data-ending-style:opacity-0 data-ending-style:duration-240 data-ending-style:[transform:var(--rest)_translateY(calc(var(--dir)*-60%))]",
  // A swipe leaves the way the finger went.
  "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)_+_120%))_translateY(var(--toast-swipe-movement-y))]",
  "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)_-_120%))_translateY(var(--toast-swipe-movement-y))]",
  "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)_+_150%))]",
  "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)_-_150%))]",
  "data-limited:opacity-0",
  "motion-reduce:transition-[opacity] motion-reduce:data-starting-style:[transform:var(--rest)] motion-reduce:data-ending-style:[transform:var(--rest)]",
  // Each type's hue and icon color.
  "data-[type=success]:[--hue:150] data-[type=info]:[--hue:255] data-[type=warning]:[--hue:80] data-[type=error]:[--hue:25]",
  "data-[type=success]:[--toast-icon:oklch(0.6_0.16_150)] data-[type=info]:[--toast-icon:oklch(0.58_0.17_255)] data-[type=warning]:[--toast-icon:oklch(0.66_0.15_70)] data-[type=error]:[--toast-icon:var(--destructive)]",
  "dark:data-[type=success]:[--toast-icon:oklch(0.75_0.17_150)] dark:data-[type=info]:[--toast-icon:oklch(0.72_0.14_255)] dark:data-[type=warning]:[--toast-icon:oklch(0.8_0.15_80)]",
  // Rich colors: the whole toast takes its type's hue, the description and icon follow the text.
  "group-data-rich-colors/toaster:[&:is([data-type=success],[data-type=info],[data-type=warning],[data-type=error])]:bg-[oklch(0.97_0.03_var(--hue))] group-data-rich-colors/toaster:[&:is([data-type=success],[data-type=info],[data-type=warning],[data-type=error])]:text-[oklch(0.42_0.12_var(--hue))]",
  "group-data-rich-colors/toaster:[&:is([data-type=success],[data-type=info],[data-type=warning],[data-type=error])]:shadow-[0_0_0_1px_oklch(0.88_0.07_var(--hue)),0_2px_4px_oklch(0_0_0/0.04),0_12px_32px_-8px_oklch(0_0_0/0.18)] group-data-rich-colors/toaster:[&:is([data-type=success],[data-type=info],[data-type=warning],[data-type=error])]:[--muted-foreground:oklch(0.42_0.12_var(--hue)/0.85)] group-data-rich-colors/toaster:[&:is([data-type=success],[data-type=info],[data-type=warning],[data-type=error])]:[--toast-icon:currentColor]",
  "group-data-rich-colors/toaster:[&:is([data-type=success],[data-type=info],[data-type=warning],[data-type=error])]:dark:bg-[oklch(0.26_0.05_var(--hue))] group-data-rich-colors/toaster:[&:is([data-type=success],[data-type=info],[data-type=warning],[data-type=error])]:dark:text-[oklch(0.88_0.1_var(--hue))]",
  "group-data-rich-colors/toaster:[&:is([data-type=success],[data-type=info],[data-type=warning],[data-type=error])]:dark:shadow-[inset_0_0_0_1px_oklch(0.38_0.08_var(--hue)),0_12px_32px_-8px_oklch(0_0_0/0.5)] group-data-rich-colors/toaster:[&:is([data-type=success],[data-type=info],[data-type=warning],[data-type=error])]:dark:[--muted-foreground:oklch(0.88_0.1_var(--hue)/0.8)] group-data-rich-colors/toaster:[&:is([data-type=success],[data-type=info],[data-type=warning],[data-type=error])]:dark:[--toast-icon:currentColor]",
);

const icons = {
  success: <CircleCheckIcon aria-hidden />,
  info: <InfoIcon aria-hidden />,
  warning: <TriangleAlertIcon aria-hidden />,
  error: <CircleXIcon aria-hidden />,
  loading: <Spinner />,
} as const;

type Position = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

function ToastList({ position }: { position: Position }) {
  const { toasts } = BaseToast.useToastManager();
  const vertical = position.startsWith("top") ? "up" : "down";
  const sideways = position.endsWith("left") ? "left" : "right";

  return toasts.map((item) => (
    <BaseToast.Root key={item.id} toast={item} swipeDirection={[sideways, vertical]} data-slot="toast" className={root}>
      <BaseToast.Content
        data-slot="toast-content"
        className="flex items-start gap-2.5 py-3 pr-2.5 pl-3.5 transition-opacity duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] data-behind:not-data-expanded:opacity-0"
      >
        {item.type && item.type in icons && (
          <span data-slot="toast-icon" aria-hidden className="mt-0.5 flex size-4 shrink-0 text-[var(--toast-icon,var(--muted-foreground))] [&_svg]:size-4">
            {icons[item.type as keyof typeof icons]}
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <BaseToast.Title data-slot="toast-title" className="text-sm/5 font-medium wrap-anywhere" />
          <BaseToast.Description data-slot="toast-description" className="text-[13px]/[18px] text-muted-foreground wrap-anywhere empty:hidden" />
        </div>
        {item.actionProps && <BaseToast.Action data-slot="toast-action" render={<Button size="xs" variant="outline" />} />}
        <BaseToast.Close
          data-slot="toast-close"
          aria-label="Dismiss"
          className="relative -mr-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-[background-color,color,outline-color,box-shadow] duration-150 ease-out before:absolute before:-inset-2.5 hover:bg-current/10 hover:text-inherit outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20"
        >
          <XIcon aria-hidden className="size-3.5" />
        </BaseToast.Close>
      </BaseToast.Content>
    </BaseToast.Root>
  ));
}

export interface ToasterOwnProps {
  /**
   * Which corner or edge of the screen the toasts stack in.
   * @remarks `"top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"`
   * @defaultValue "bottom-right"
   */
  position?: Position;
  /**
   * Color each whole toast by its type: green for success, red for errors, amber for warnings,
   * blue for info. Loading and untyped toasts stay plain.
   * @defaultValue false
   */
  richColors?: boolean;
  /**
   * How many toasts show at once. Older ones fade out.
   * @defaultValue 3
   */
  limit?: number;
  /**
   * How long a toast stays, in milliseconds; 0 keeps toasts until they're dismissed. A toast with an
   * action stays at least 6000 unless it sets its own.
   * @defaultValue 4000
   */
  timeout?: number;
  /**
   * Show the toasts of a manager from `createToastManager` instead of the shared `toast`.
   */
  toastManager?: Manager;
  className?: string;
}

/** Where toasts appear. Mount one, near the root of your app, then call `toast.add` from anywhere. */
function Toaster({ position = "bottom-right", richColors = false, limit = 3, timeout = 4000, toastManager = toast, className }: ToasterOwnProps) {
  useEffect(() => {
    baseTimeouts.set(toastManager, timeout);
  }, [toastManager, timeout]);

  return (
    <BaseToast.Provider toastManager={toastManager} limit={limit} timeout={timeout}>
      <BaseToast.Portal>
        <BaseToast.Viewport
          data-slot="toaster"
          data-position={position}
          data-rich-colors={richColors ? "" : undefined}
          className={cn(viewport, className)}
        >
          <ToastList position={position} />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

export { createToastManager, toast, toastDefaults, Toaster };
