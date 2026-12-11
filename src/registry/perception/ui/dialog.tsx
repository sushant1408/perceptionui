"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type Ref,
} from "react";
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

/** Measures once, at the moment the dialog opens or starts closing; nothing runs per frame. */
function applyOrigin(popup: HTMLElement, trigger: Element | null) {
  const origin = morphOrigin(measure(trigger), { width: window.innerWidth, height: window.innerHeight });
  popup.dataset.morph = origin ? "trigger" : "none";
  for (const [name, value] of Object.entries(origin ?? {})) popup.style.setProperty(name, value);
}

function assignRef<T>(ref: Ref<T> | undefined, value: T) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

/** Hands the popup element to its Dialog, which measures the trigger for it. */
const MorphContext = createContext<(popup: HTMLElement | null) => void>(() => {});

function Dialog({ onOpenChange, onOpenChangeComplete, open, ...props }: BaseDialog.Root.Props) {
  const trigger = useRef<Element | null>(null);
  const popup = useRef<HTMLElement | null>(null);
  const attach = useCallback((element: HTMLElement | null) => {
    popup.current = element;
    if (element) applyOrigin(element, trigger.current);
  }, []);

  // A dialog closed from code never calls onOpenChange, so measure the way back here too.
  const wasOpen = useRef(open);
  useLayoutEffect(() => {
    if (wasOpen.current && open === false && popup.current) applyOrigin(popup.current, trigger.current);
    wasOpen.current = open;
  }, [open]);

  return (
    <MorphContext.Provider value={attach}>
      <BaseDialog.Root
        open={open}
        onOpenChange={(next, details) => {
          if (next) trigger.current = details.trigger ?? null;
          else if (popup.current) applyOrigin(popup.current, trigger.current);
          onOpenChange?.(next, details);
        }}
        onOpenChangeComplete={(next) => {
          // Forget the trigger once closed, so a later open from code doesn't grow from it.
          if (!next) trigger.current = null;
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
  children,
  ref,
  ...props
}: DialogContentProps) {
  const attach = useContext(MorphContext);
  const setPopup = useCallback(
    (element: HTMLDivElement | null) => {
      attach(element);
      assignRef(ref, element);
    },
    [attach, ref],
  );

  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop data-slot="dialog-backdrop" className="pui-dialog-backdrop" />
      <BaseDialog.Popup
        ref={setPopup}
        data-slot="dialog-content"
        data-size={size}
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
            <BaseDialog.Close
              data-slot="dialog-close-button"
              aria-label="Close"
              className="pui-dialog-content absolute top-3 right-3 inline-flex size-8 touch-manipulation items-center justify-center rounded-lg text-muted-foreground transition-[background-color,color] duration-150 ease-out before:absolute before:-inset-1 hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:before:-inset-1.5"
            >
              <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </BaseDialog.Close>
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
