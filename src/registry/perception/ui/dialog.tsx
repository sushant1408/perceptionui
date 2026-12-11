"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import { createContext, useContext, useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";
import "./dialog.css";

/** The trigger as the Morph sees it: where it is, its corner radius and its color. */
export type MorphTrigger = {
  rect: { left: number; top: number; width: number; height: number };
  radius: string;
  background: string;
  connected: boolean;
};

/**
 * The custom properties that start the dialog as its trigger: the trigger's offset from the
 * viewport centre, its size, radius and color. `null` means there is nothing to grow from (opened
 * from code, or the trigger left the page), and the dialog fades in from the centre instead.
 */
export function morphOrigin(
  trigger: MorphTrigger | null,
  viewport: { width: number; height: number },
): Record<string, string> | null {
  if (!trigger?.connected) return null;
  const { left, top, width, height } = trigger.rect;
  const transparent = trigger.background === "transparent" || trigger.background === "rgba(0, 0, 0, 0)";
  return {
    "--dialog-dx": `${left + width / 2 - viewport.width / 2}px`,
    "--dialog-dy": `${top + height / 2 - viewport.height / 2}px`,
    "--dialog-tw": `${width}px`,
    "--dialog-th": `${height}px`,
    "--dialog-tr": trigger.radius || "0px",
    "--dialog-from": transparent ? "var(--accent)" : trigger.background,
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
  return morphOrigin(measure(trigger), { width: window.innerWidth, height: window.innerHeight });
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
      <BaseDialog.Backdrop data-slot="dialog-backdrop" className="pui-dialog-backdrop" />
      <BaseDialog.Popup
        data-slot="dialog-content"
        data-size={size}
        data-morph={origin ? "trigger" : "none"}
        style={(state) => ({ ...origin, ...(typeof style === "function" ? style(state) : style) })}
        className={(state) =>
          cn("pui-dialog-popup", typeof className === "function" ? className(state) : className)
        }
        {...props}
      >
        <div aria-hidden className="pui-dialog-shadow" />
        <div className="pui-dialog-shell">
          <div className="pui-dialog-body">
            <div className="pui-dialog-content p-6 pointer-coarse:p-5">{children}</div>
          </div>
          {showCloseButton && (
            <div className="pui-dialog-content absolute top-3 right-3 flex">
              <BaseDialog.Close
                data-slot="dialog-close-button"
                aria-label="Close"
                className="relative inline-flex size-8 touch-manipulation items-center justify-center rounded-lg text-muted-foreground transition-[background-color,color] duration-150 ease-out before:absolute before:-inset-1 hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:before:-inset-1.5"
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
