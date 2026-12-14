"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import { createContext, useContext, useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

/** The trigger as the Morph sees it: where it is, its corner radius and its color. */
export type MorphTrigger = {
  rect: { left: number; top: number; width: number; height: number };
  radius: string;
  background: string;
  connected: boolean;
};

/**
 * The Morph's custom properties (from perceptionui/tailwind.css): the trigger's offset from the
 * viewport centre, where the dialog rests, its size, radius and color. `null` means there is
 * nothing to grow from (opened from code, a trigger that left the page or has no size), and the
 * dialog fades in from the centre instead.
 */
export function morphOrigin(
  trigger: MorphTrigger | null,
  viewport: { width: number; height: number },
): Record<string, string> | null {
  if (!trigger?.connected) return null;
  const { left, top, width, height } = trigger.rect;
  if (width === 0 || height === 0) return null;
  const transparent = trigger.background === "transparent" || trigger.background === "rgba(0, 0, 0, 0)";
  return {
    "--morph-x": `${left + width / 2 - viewport.width / 2}px`,
    "--morph-y": `${top + height / 2 - viewport.height / 2}px`,
    "--morph-w": `${width}px`,
    "--morph-h": `${height}px`,
    "--morph-radius": trigger.radius || "0px",
    "--morph-from": transparent ? "var(--accent)" : trigger.background,
  };
}

function measure(element: Element | null): MorphTrigger | null {
  if (!(element instanceof HTMLElement)) return null;
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  return {
    rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
    radius: style.borderRadius,
    background: style.backgroundColor,
    connected: element.isConnected,
  };
}

function measureOrigin(trigger: Element | null) {
  // The scroll lock reserves the scrollbar's gutter, so the dialog centres on the client area.
  const { clientWidth, clientHeight } = document.documentElement;
  return morphOrigin(measure(trigger), { width: clientWidth, height: clientHeight });
}

/**
 * Where the open dialog grows from. It reaches the popup as props, so the starting state is in
 * place the moment the popup is inserted; measuring after insertion would restart the transition.
 */
const MorphContext = createContext<Record<string, string> | null>(null);

function Dialog({ onOpenChange, onOpenChangeComplete, open, ...props }: BaseDialog.Root.Props) {
  const trigger = useRef<Element | null>(null);
  const [origin, setOrigin] = useState<Record<string, string> | null>(null);

  // Closed from code, the dialog never hears onOpenChange: measure the way back here instead.
  const wasOpen = useRef(open);
  useLayoutEffect(() => {
    if (wasOpen.current && open === false) setOrigin(measureOrigin(trigger.current));
    wasOpen.current = open;
  }, [open]);

  // A trigger removed by the same click that closed the dialog (a deleted card) is still on the
  // page when the close is measured; once the removal commits, fall back to the centre fade.
  // It runs after every commit, so a removal in a later render is caught too; clearing `origin`
  // makes the guard false, so it can't loop.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (origin && !trigger.current?.isConnected) setOrigin(null);
  });

  return (
    <MorphContext.Provider value={origin}>
      <BaseDialog.Root
        open={open}
        onOpenChange={(next, details) => {
          // Measured once on open and once on close; nothing runs per frame.
          if (next) trigger.current = details.trigger ?? null;
          setOrigin(measureOrigin(trigger.current));
          onOpenChange?.(next, details);
        }}
        onOpenChangeComplete={(next) => {
          // Forget the trigger once closed, so a later open from code doesn't grow from it.
          if (!next) {
            trigger.current = null;
            setOrigin(null);
          }
          onOpenChangeComplete?.(next);
        }}
        {...props}
      />
    </MorphContext.Provider>
  );
}

function DialogTrigger({ className, ...props }: BaseDialog.Trigger.Props) {
  return <BaseDialog.Trigger data-slot="dialog-trigger" className={className} {...props} />;
}

export interface DialogContentOwnProps {
  /**
   * Width of the dialog: 24rem, 28rem or 36rem, never wider than the viewport minus 2rem.
   * @remarks `"sm" | "default" | "lg"`
   * @defaultValue "default"
   */
  size?: "sm" | "default" | "lg";
  /**
   * Shows the close button in the top-right corner.
   * @defaultValue true
   */
  showCloseButton?: boolean;
}

export type DialogContentProps = DialogContentOwnProps & BaseDialog.Popup.Props;

// Plain classes, so cn lets a width in className replace them.
const widths = {
  sm: "w-[min(24rem,calc(100vw-2rem))]",
  default: "w-[min(28rem,calc(100vw-2rem))]",
  lg: "w-[min(36rem,calc(100vw-2rem))]",
} as const;

function DialogContent({
  size = "default",
  showCloseButton = true,
  className,
  style,
  children,
  ...props
}: DialogContentProps) {
  const origin = useContext(MorphContext);

  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop
        data-slot="dialog-backdrop"
        className="fixed inset-0 z-50 min-h-dvh bg-black/60 backdrop-blur-xs transition-opacity duration-380 ease-[cubic-bezier(0.32,0.72,0,1)] data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:duration-150 supports-[-webkit-touch-callout:none]:absolute"
      />
      <BaseDialog.Popup
        data-slot="dialog-content"
        data-size={size}
        data-morph={origin ? "trigger" : "none"}
        style={(state) => ({ ...origin, ...(typeof style === "function" ? style(state) : style) })}
        className={(state) =>
          cn(
            "group/dialog morph fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 outline-none data-nested-dialog-open:-translate-y-[calc(50%+0.75rem)] data-nested-dialog-open:scale-96 motion-reduce:data-nested-dialog-open:-translate-y-1/2 motion-reduce:data-nested-dialog-open:scale-100",
            widths[size],
            typeof className === "function" ? className(state) : className,
          )
        }
        {...props}
      >
        {/* Depth sits outside the clipped surface, so the Morph never crops it. */}
        <div
          aria-hidden
          className="morph-content pointer-events-none absolute inset-0 rounded-[var(--morph-surface-radius,16px)] shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_2px_4px_oklch(0_0_0/0.04),0_12px_32px_-8px_oklch(0_0_0/0.18),0_32px_64px_-16px_oklch(0_0_0/0.16)] dark:shadow-none"
        />
        {/* A dialog with another open on top of it dims, so the top one reads as the one to answer. */}
        <div className="morph-surface relative overflow-hidden rounded-[var(--morph-surface-radius,16px)] bg-popover text-popover-foreground after:pointer-events-none after:absolute after:inset-0 after:z-2 after:bg-black/32 after:opacity-0 after:transition-opacity after:duration-380 after:ease-[cubic-bezier(0.32,0.72,0,1)] group-data-nested-dialog-open/dialog:after:opacity-100 dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.09),inset_0_1px_0_oklch(1_0_0/0.04)]">
          <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain">
            <div className="morph-content p-6 pointer-coarse:p-5">{children}</div>
          </div>
          {showCloseButton && (
            <div className="morph-content absolute top-3 right-3 flex">
              <BaseDialog.Close
                data-slot="dialog-close-button"
                aria-label="Close"
                className="relative inline-flex size-8 touch-manipulation items-center justify-center rounded-lg text-muted-foreground transition-[background-color,color,outline-color,box-shadow] duration-150 ease-out before:absolute before:-inset-1 hover:bg-accent hover:text-foreground outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 pointer-coarse:before:-inset-1.5"
              >
                <XIcon aria-hidden className="size-4" strokeWidth={1.75} />
              </BaseDialog.Close>
            </div>
          )}
        </div>
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}

function DialogHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1.5 pr-10", className)}
      {...props}
    />
  );
}

function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("mt-6 flex justify-end gap-2 max-sm:flex-col-reverse max-sm:items-stretch", className)}
      {...props}
    />
  );
}

function DialogTitle({ className, ...props }: BaseDialog.Title.Props) {
  return (
    <BaseDialog.Title
      data-slot="dialog-title"
      className={(state) =>
        cn(
          "text-lg leading-snug font-semibold tracking-[-0.01em] text-balance",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}

function DialogDescription({ className, ...props }: BaseDialog.Description.Props) {
  return (
    <BaseDialog.Description
      data-slot="dialog-description"
      className={(state) =>
        cn(
          "text-sm leading-relaxed text-pretty text-muted-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}

function DialogClose(props: BaseDialog.Close.Props) {
  return <BaseDialog.Close data-slot="dialog-close" {...props} />;
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
};
