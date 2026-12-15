"use client";

import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { XIcon } from "lucide-react";
import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type Dispatch,
  type SetStateAction,
} from "react";
import { cn } from "@/registry/perception/lib/utils";

type ClassName<State> = string | ((state: State) => string | undefined) | undefined;

function merge<State>(base: string, className: ClassName<State>) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className);
}

type Side = "top" | "right" | "bottom" | "left";
type Variant = "default" | "floating";

// A sheet swipes away toward the edge it came from.
const directions = { top: "up", right: "right", bottom: "down", left: "left" } as const;

/**
 * Where focus lands when the sheet opens. On a touch screen or with a pen the panel itself takes it, so no
 * keyboard pops up over the sheet; with a mouse or keyboard the first field does.
 */
export function focusOnOpen(type: string, panel: HTMLElement | null) {
  return type === "touch" || type === "pen" ? panel : true;
}

/** `SheetContent` tells the root which side it's on, so the swipe direction follows it. */
const SideContext = createContext<Dispatch<SetStateAction<Side>>>(() => {});

/** Whether the sheet is modal: a non-modal sheet has no backdrop, so the page stays usable. */
const ModalContext = createContext<BaseDrawer.Root.Props["modal"]>(true);

/**
 * Built on Base UI's Drawer, so a sheet swipes away toward its edge and, inside the receding
 * wrapper from Drawer, makes the page recede behind it.
 */
function Sheet({ modal = true, ...props }: BaseDrawer.Root.Props) {
  const [side, setSide] = useState<Side>("right");
  const root = (
    <SideContext.Provider value={setSide}>
      <ModalContext.Provider value={modal}>
        <BaseDrawer.Root swipeDirection={directions[side]} modal={modal} {...props} />
      </ModalContext.Provider>
    </SideContext.Provider>
  );
  // A sheet tells the nearest provider it's open, and the page recedes. A non-modal sheet sits
  // beside a page that's still in use, so it reports to an empty provider of its own instead.
  return modal === false ? <BaseDrawer.Provider>{root}</BaseDrawer.Provider> : root;
}

function SheetTrigger(props: BaseDrawer.Trigger.Props) {
  return <BaseDrawer.Trigger data-slot="sheet-trigger" {...props} />;
}

function SheetClose(props: BaseDrawer.Close.Props) {
  return <BaseDrawer.Close data-slot="sheet-close" {...props} />;
}

const ease = "ease-[cubic-bezier(0.32,0.72,0,1)]";

const overlays: Record<Variant, string> = {
  default: `fixed inset-0 z-50 min-h-dvh bg-black/35 opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-450 ${ease} data-starting-style:opacity-0 data-ending-style:opacity-0 data-swiping:duration-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*337ms)] motion-reduce:duration-150 motion-reduce:data-ending-style:duration-150 supports-[-webkit-touch-callout:none]:absolute`,
  floating: `fixed inset-0 z-50 min-h-dvh bg-black/40 backdrop-blur-xs opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-380 ${ease} data-starting-style:opacity-0 data-ending-style:opacity-0 data-swiping:duration-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*285ms)] motion-reduce:duration-150 motion-reduce:data-ending-style:duration-150 supports-[-webkit-touch-callout:none]:absolute`,
};

/**
 * The panel's position is two variables, `--drawer-tx` and `--drawer-ty`: at rest they follow the
 * finger; entering and leaving, each side and variant moves them off its own edge.
 */
const panelBase = `pointer-events-auto relative flex flex-col bg-popover text-popover-foreground outline-none touch-none shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_2px_4px_oklch(0_0_0/0.04),0_12px_32px_-8px_oklch(0_0_0/0.18),0_32px_64px_-16px_oklch(0_0_0/0.16)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.09)] [--drawer-tx:var(--drawer-swipe-movement-x,0px)] [--drawer-ty:var(--drawer-swipe-movement-y,0px)] [transform:translate(var(--drawer-tx),var(--drawer-ty))] transition-[transform,opacity] ${ease} data-swiping:duration-0 data-swiping:select-none motion-reduce:transition-[opacity] motion-reduce:duration-150 motion-reduce:data-ending-style:duration-150 motion-reduce:data-starting-style:opacity-0 motion-reduce:data-ending-style:opacity-0 motion-reduce:data-starting-style:[--drawer-tx:0px]! motion-reduce:data-ending-style:[--drawer-tx:0px]! motion-reduce:data-starting-style:[--drawer-ty:0px]! motion-reduce:data-ending-style:[--drawer-ty:0px]!`;

// Recede: flush against its edge with only the inside corners rounded, sliding fully in.
const recedeSides: Record<Side, string> = {
  right:
    "h-full w-3/4 sm:max-w-sm rounded-l-2xl data-starting-style:[--drawer-tx:calc(100%+2px)] data-ending-style:[--drawer-tx:calc(100%+2px)]",
  left: "h-full w-3/4 sm:max-w-sm rounded-r-2xl data-starting-style:[--drawer-tx:calc(-100%-2px)] data-ending-style:[--drawer-tx:calc(-100%-2px)]",
  top: "h-auto max-h-[85dvh] w-full rounded-b-2xl data-starting-style:[--drawer-ty:calc(-100%-2px)] data-ending-style:[--drawer-ty:calc(-100%-2px)]",
  bottom:
    "h-auto max-h-[85dvh] w-full rounded-t-2xl data-starting-style:[--drawer-ty:calc(100%+2px)] data-ending-style:[--drawer-ty:calc(100%+2px)]",
};

// Float: a card 8px from the edges that travels 24px and fades. Swiped away, it leaves the screen.
const floatingSides: Record<Side, string> = {
  right:
    "h-full w-3/4 sm:max-w-sm data-starting-style:[--drawer-tx:24px] data-ending-style:[--drawer-tx:24px] data-swipe-dismiss:data-ending-style:[--drawer-tx:calc(100%+10px)]",
  left: "h-full w-3/4 sm:max-w-sm data-starting-style:[--drawer-tx:-24px] data-ending-style:[--drawer-tx:-24px] data-swipe-dismiss:data-ending-style:[--drawer-tx:calc(-100%-10px)]",
  top: "h-auto max-h-[calc(85dvh-1rem)] w-full data-starting-style:[--drawer-ty:-24px] data-ending-style:[--drawer-ty:-24px] data-swipe-dismiss:data-ending-style:[--drawer-ty:calc(-100%-10px)]",
  bottom:
    "h-auto max-h-[calc(85dvh-1rem)] w-full data-starting-style:[--drawer-ty:24px] data-ending-style:[--drawer-ty:24px] data-swipe-dismiss:data-ending-style:[--drawer-ty:calc(100%+10px)]",
};

const variants: Record<Variant, string> = {
  default: "duration-450 data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*337ms)]",
  floating:
    "rounded-2xl duration-380 data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*285ms)] data-starting-style:opacity-0 data-ending-style:opacity-0",
};

const viewportSides: Record<Side, string> = {
  right: "justify-end",
  left: "justify-start",
  top: "items-start",
  bottom: "items-end",
};

export interface SheetContentOwnProps {
  /**
   * The edge the sheet slides in from, and swipes back toward.
   * @remarks `"top" | "right" | "bottom" | "left"`
   * @defaultValue "right"
   */
  side?: Side;
  /**
   * `default` slides in flush against its edge; `floating` is a card 8px from the edges that fades in.
   * @remarks `"default" | "floating"`
   * @defaultValue "default"
   */
  variant?: Variant;
  /**
   * Shows the close button in the top-right corner.
   * @defaultValue true
   */
  showCloseButton?: boolean;
}

export type SheetContentProps = SheetContentOwnProps & BaseDrawer.Popup.Props;

function SheetContent({
  side = "right",
  variant = "default",
  showCloseButton = true,
  className,
  children,
  initialFocus,
  ...props
}: SheetContentProps) {
  const panel = useRef<HTMLDivElement>(null);
  const setSide = useContext(SideContext);
  const modal = useContext(ModalContext);
  useLayoutEffect(() => setSide(side), [setSide, side]);

  return (
    <BaseDrawer.Portal>
      {modal !== false && <BaseDrawer.Backdrop data-slot="sheet-overlay" className={overlays[variant]} />}
      <BaseDrawer.Viewport
        data-slot="sheet-viewport"
        className={cn("pointer-events-none fixed inset-0 z-50 flex", viewportSides[side], variant === "floating" && "p-2")}
      >
        <BaseDrawer.Popup
          ref={panel}
          data-slot="sheet-content"
          data-side={side}
          data-variant={variant}
          initialFocus={initialFocus ?? ((type) => focusOnOpen(type, panel.current))}
          className={merge(
            cn(panelBase, variants[variant], variant === "floating" ? floatingSides[side] : recedeSides[side]),
            className,
          )}
          {...props}
        >
          {/* The content scrolls and lets text be selected; the rest of the panel is a drag surface. */}
          <BaseDrawer.Content
            data-slot="sheet-body"
            className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)] touch-auto"
          >
            {children}
          </BaseDrawer.Content>
          {showCloseButton && (
            <BaseDrawer.Close
              data-slot="sheet-close-button"
              aria-label="Close"
              className="absolute top-3 right-3 inline-flex size-8 touch-manipulation items-center justify-center rounded-lg text-muted-foreground transition-[background-color,color,outline-color,box-shadow] duration-150 ease-out outline-1 -outline-offset-1 outline-transparent before:absolute before:-inset-1 pointer-coarse:before:-inset-1.5 hover:bg-accent hover:text-foreground focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20"
            >
              <XIcon aria-hidden className="size-4" strokeWidth={1.75} />
            </BaseDrawer.Close>
          )}
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </BaseDrawer.Portal>
  );
}

function SheetHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="sheet-header" className={cn("flex flex-col gap-1.5 p-6 pr-12", className)} {...props} />;
}

function SheetFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-6 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

function SheetTitle({ className, ...props }: BaseDrawer.Title.Props) {
  return (
    <BaseDrawer.Title
      data-slot="sheet-title"
      className={merge("text-base leading-snug font-semibold tracking-[-0.01em] text-balance", className)}
      {...props}
    />
  );
}

function SheetDescription({ className, ...props }: BaseDrawer.Description.Props) {
  return (
    <BaseDrawer.Description
      data-slot="sheet-description"
      className={merge("text-sm leading-relaxed text-pretty text-muted-foreground", className)}
      {...props}
    />
  );
}

export { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger };
