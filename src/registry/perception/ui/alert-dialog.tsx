"use client";

import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { createContext, useContext, type ComponentProps } from "react";
import { Button, type ButtonProps } from "@/registry/perception/ui/button";
import { useMorph } from "@/registry/perception/lib/morph";
import { cn } from "@/registry/perception/lib/utils";

type ClassName<State> = string | ((state: State) => string | undefined) | undefined;

function merge<State>(base: string, className: ClassName<State>) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className);
}

/** Where the open alert dialog grows from: the button that opened it, measured by the Morph. */
const MorphContext = createContext<Record<string, string> | null>(null);

function AlertDialog({ onOpenChange, onOpenChangeComplete, open, ...props }: BaseAlertDialog.Root.Props) {
  const morph = useMorph({ open, onOpenChange, onOpenChangeComplete });

  return (
    <MorphContext.Provider value={morph.origin}>
      <BaseAlertDialog.Root
        open={open}
        onOpenChange={morph.onOpenChange}
        onOpenChangeComplete={morph.onOpenChangeComplete}
        {...props}
      />
    </MorphContext.Provider>
  );
}

function AlertDialogTrigger(props: BaseAlertDialog.Trigger.Props) {
  return <BaseAlertDialog.Trigger data-slot="alert-dialog-trigger" {...props} />;
}

export interface AlertDialogContentOwnProps {
  /**
   * Width: 28rem, or 20rem for a short question with a centred header and two equal buttons.
   * Never wider than the viewport minus 2rem.
   * @remarks `"default" | "sm"`
   * @defaultValue "default"
   */
  size?: "default" | "sm";
}

export type AlertDialogContentProps = AlertDialogContentOwnProps & BaseAlertDialog.Popup.Props;

// Plain classes, so cn lets a width in className replace them.
const widths = {
  default: "w-[min(28rem,calc(100vw-2rem))]",
  sm: "w-[min(20rem,calc(100vw-2rem))]",
} as const;

/** The Dialog's surface and Morph, without a close button: an alert dialog is answered, not dismissed. */
function AlertDialogContent({ size = "default", className, style, children, ...props }: AlertDialogContentProps) {
  const origin = useContext(MorphContext);

  return (
    <BaseAlertDialog.Portal>
      <BaseAlertDialog.Backdrop
        data-slot="alert-dialog-backdrop"
        className="fixed inset-0 z-50 min-h-dvh bg-black/60 backdrop-blur-xs transition-opacity duration-380 ease-[cubic-bezier(0.32,0.72,0,1)] data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:duration-150 supports-[-webkit-touch-callout:none]:absolute"
      />
      <BaseAlertDialog.Popup
        data-slot="alert-dialog-content"
        data-size={size}
        data-morph={origin ? "trigger" : "none"}
        style={(state) => ({ ...origin, ...(typeof style === "function" ? style(state) : style) })}
        className={(state) =>
          cn(
            "group/alert-dialog group/dialog morph fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 outline-none data-nested-dialog-open:-translate-y-[calc(50%+0.75rem)] data-nested-dialog-open:scale-96 motion-reduce:data-nested-dialog-open:-translate-y-1/2 motion-reduce:data-nested-dialog-open:scale-100",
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
        <div className="morph-surface relative overflow-hidden rounded-[var(--morph-surface-radius,16px)] bg-popover text-popover-foreground after:pointer-events-none after:absolute after:inset-0 after:z-2 after:bg-black/32 after:opacity-0 after:transition-opacity after:duration-380 after:ease-[cubic-bezier(0.32,0.72,0,1)] group-data-nested-dialog-open/dialog:after:opacity-100 dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.09),inset_0_1px_0_oklch(1_0_0/0.04)]">
          <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain">
            <div className="morph-content p-6 pointer-coarse:p-5">{children}</div>
          </div>
        </div>
      </BaseAlertDialog.Popup>
    </BaseAlertDialog.Portal>
  );
}

function AlertDialogHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn(
        "grid gap-1.5 group-data-[size=sm]/alert-dialog:items-center group-data-[size=sm]/alert-dialog:justify-items-center group-data-[size=sm]/alert-dialog:text-center",
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogMedia({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-media"
      className={cn(
        "mb-2 inline-flex size-10 items-center justify-center rounded-md bg-muted text-foreground [&_svg]:size-5 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "mt-6 flex justify-end gap-2 max-sm:flex-col-reverse max-sm:items-stretch group-data-[size=sm]/alert-dialog:grid group-data-[size=sm]/alert-dialog:grid-cols-2",
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogTitle({ className, ...props }: BaseAlertDialog.Title.Props) {
  return (
    <BaseAlertDialog.Title
      data-slot="alert-dialog-title"
      className={merge("text-lg leading-snug font-semibold tracking-[-0.01em] text-balance", className)}
      {...props}
    />
  );
}

function AlertDialogDescription({ className, ...props }: BaseAlertDialog.Description.Props) {
  return (
    <BaseAlertDialog.Description
      data-slot="alert-dialog-description"
      className={merge("text-sm leading-relaxed text-pretty text-muted-foreground", className)}
      {...props}
    />
  );
}

/** Closes the dialog without acting. An outline Button by default; takes Button's variant and size. */
function AlertDialogCancel({ variant = "outline", size, ...props }: ButtonProps) {
  return (
    <BaseAlertDialog.Close
      data-slot="alert-dialog-cancel"
      render={<Button variant={variant} size={size} />}
      {...props}
    />
  );
}

/**
 * Does what the dialog asks, then closes it. A default Button; takes Button's variant and size.
 * For an action that must finish first (a request), use a plain Button and close from code.
 */
function AlertDialogAction({ variant, size, ...props }: ButtonProps) {
  return (
    <BaseAlertDialog.Close
      data-slot="alert-dialog-action"
      render={<Button variant={variant} size={size} />}
      {...props}
    />
  );
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
};
