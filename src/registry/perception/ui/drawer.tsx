"use client";

import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { createContext, useContext, useEffect, useRef, type ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

type ClassName<State> = string | ((state: State) => string | undefined) | undefined;

function merge<State>(base: string, className: ClassName<State>) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className);
}

type Variant = "default" | "floating";

/**
 * Where focus lands when the drawer opens. On a touch screen or with a pen the panel itself takes it, so no
 * keyboard pops up over the drawer; with a mouse or keyboard the first field does.
 */
export function focusOnOpen(type: string, panel: HTMLElement | null) {
  return type === "touch" || type === "pen" ? panel : true;
}

/** Whether the drawer is modal: a non-modal drawer has no backdrop, so the page stays usable. */
const ModalContext = createContext<BaseDrawer.Root.Props["modal"]>(true);

function Drawer({ modal = true, ...props }: BaseDrawer.Root.Props) {
  const root = (
    <ModalContext.Provider value={modal}>
      <BaseDrawer.Root modal={modal} {...props} />
    </ModalContext.Provider>
  );
  // A drawer tells the nearest provider it's open, and the page recedes. A non-modal drawer sits
  // beside a page that's still in use, so it reports to an empty provider of its own instead.
  return modal === false ? <BaseDrawer.Provider>{root}</BaseDrawer.Provider> : root;
}

function DrawerTrigger(props: BaseDrawer.Trigger.Props) {
  return <BaseDrawer.Trigger data-slot="drawer-trigger" {...props} />;
}

function DrawerPortal(props: BaseDrawer.Portal.Props) {
  return <BaseDrawer.Portal data-slot="drawer-portal" {...props} />;
}

function DrawerClose(props: BaseDrawer.Close.Props) {
  return <BaseDrawer.Close data-slot="drawer-close" {...props} />;
}

const ease = "ease-[cubic-bezier(0.32,0.72,0,1)]";

// The backdrop fades with the finger as the drawer is dragged away.
const overlays: Record<Variant, string> = {
  default: `fixed inset-0 z-50 min-h-dvh bg-black/35 opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-450 ${ease} data-starting-style:opacity-0 data-ending-style:opacity-0 data-swiping:duration-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*337ms)] motion-reduce:duration-150 motion-reduce:data-ending-style:duration-150 supports-[-webkit-touch-callout:none]:absolute`,
  floating: `fixed inset-0 z-50 min-h-dvh bg-black/40 backdrop-blur-xs opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-380 ${ease} data-starting-style:opacity-0 data-ending-style:opacity-0 data-swiping:duration-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*285ms)] motion-reduce:duration-150 motion-reduce:data-ending-style:duration-150 supports-[-webkit-touch-callout:none]:absolute`,
};

function DrawerOverlay({
  variant = "default",
  className,
  ...props
}: { variant?: Variant } & BaseDrawer.Backdrop.Props) {
  return <BaseDrawer.Backdrop data-slot="drawer-overlay" className={merge(overlays[variant], className)} {...props} />;
}

/**
 * The panel's position is two variables: `--drawer-tx` and `--drawer-ty`. At rest they follow the
 * finger and the snap point; entering and leaving, each variant moves them off its own edge.
 */
const panelBase = `group/drawer pointer-events-auto relative flex flex-col bg-popover text-popover-foreground outline-none touch-none shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_2px_4px_oklch(0_0_0/0.04),0_12px_32px_-8px_oklch(0_0_0/0.18),0_32px_64px_-16px_oklch(0_0_0/0.16)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.09)] [--drawer-tx:var(--drawer-swipe-movement-x,0px)] [--drawer-ty:calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px))] [transform:translate(var(--drawer-tx),var(--drawer-ty))_scale(calc(1-var(--nested-drawers,0)*0.05))] transition-[transform,opacity] ${ease} data-swiping:duration-0 data-swiping:select-none data-[swipe-direction=down]:origin-top data-[swipe-direction=up]:origin-bottom data-[swipe-direction=down]:max-h-[calc(100dvh-3rem)] data-[swipe-direction=up]:max-h-[calc(100dvh-3rem)] data-[swipe-direction=down]:w-full data-[swipe-direction=up]:w-full data-[swipe-direction=left]:h-full data-[swipe-direction=right]:h-full motion-reduce:transition-[opacity] motion-reduce:duration-150 motion-reduce:data-ending-style:duration-150 motion-reduce:data-starting-style:opacity-0 motion-reduce:data-ending-style:opacity-0 motion-reduce:data-starting-style:[--drawer-tx:0px]! motion-reduce:data-ending-style:[--drawer-tx:0px]! motion-reduce:data-starting-style:[--drawer-ty:var(--drawer-snap-point-offset,0px)]! motion-reduce:data-ending-style:[--drawer-ty:var(--drawer-snap-point-offset,0px)]!`;

const panels: Record<Variant, string> = {
  // Recede: flush against its edge, only the inside corners rounded, sliding fully in. The surface
  // continues 3rem past the edge, so dragging further open never shows a gap.
  default: `duration-450 data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*337ms)] data-[swipe-direction=down]:rounded-t-2xl data-[swipe-direction=up]:rounded-b-2xl data-[swipe-direction=right]:rounded-l-2xl data-[swipe-direction=left]:rounded-r-2xl data-[swipe-direction=left]:w-[min(24rem,calc(100vw-3rem))] data-[swipe-direction=right]:w-[min(24rem,calc(100vw-3rem))] after:pointer-events-none after:absolute after:bg-inherit after:content-[''] data-[swipe-direction=down]:after:inset-x-0 data-[swipe-direction=down]:after:top-full data-[swipe-direction=down]:after:h-12 data-[swipe-direction=up]:after:inset-x-0 data-[swipe-direction=up]:after:bottom-full data-[swipe-direction=up]:after:h-12 data-[swipe-direction=right]:after:inset-y-0 data-[swipe-direction=right]:after:left-full data-[swipe-direction=right]:after:w-12 data-[swipe-direction=left]:after:inset-y-0 data-[swipe-direction=left]:after:right-full data-[swipe-direction=left]:after:w-12 data-[swipe-direction=down]:data-starting-style:[--drawer-ty:calc(100%+2px)] data-[swipe-direction=down]:data-ending-style:[--drawer-ty:calc(100%+2px)] data-[swipe-direction=up]:data-starting-style:[--drawer-ty:calc(-100%-2px)] data-[swipe-direction=up]:data-ending-style:[--drawer-ty:calc(-100%-2px)] data-[swipe-direction=right]:data-starting-style:[--drawer-tx:calc(100%+2px)] data-[swipe-direction=right]:data-ending-style:[--drawer-tx:calc(100%+2px)] data-[swipe-direction=left]:data-starting-style:[--drawer-tx:calc(-100%-2px)] data-[swipe-direction=left]:data-ending-style:[--drawer-tx:calc(-100%-2px)]`,
  // Float: a card 8px from the edges that travels 24px and fades. Swiped away, it leaves the screen.
  floating: `rounded-2xl duration-380 data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*285ms)] data-starting-style:opacity-0 data-ending-style:opacity-0 data-[swipe-direction=down]:max-w-lg data-[swipe-direction=up]:max-w-lg data-[swipe-direction=left]:w-[min(24rem,calc(100vw-1rem))] data-[swipe-direction=right]:w-[min(24rem,calc(100vw-1rem))] data-[swipe-direction=down]:data-starting-style:[--drawer-ty:calc(var(--drawer-snap-point-offset,0px)+24px)] data-[swipe-direction=down]:data-ending-style:[--drawer-ty:calc(var(--drawer-snap-point-offset,0px)+24px)] data-[swipe-direction=up]:data-starting-style:[--drawer-ty:-24px] data-[swipe-direction=up]:data-ending-style:[--drawer-ty:-24px] data-[swipe-direction=right]:data-starting-style:[--drawer-tx:24px] data-[swipe-direction=right]:data-ending-style:[--drawer-tx:24px] data-[swipe-direction=left]:data-starting-style:[--drawer-tx:-24px] data-[swipe-direction=left]:data-ending-style:[--drawer-tx:-24px] data-[swipe-direction=down]:data-swipe-dismiss:data-ending-style:[--drawer-ty:calc(100%+10px)] data-[swipe-direction=up]:data-swipe-dismiss:data-ending-style:[--drawer-ty:calc(-100%-10px)] data-[swipe-direction=right]:data-swipe-dismiss:data-ending-style:[--drawer-tx:calc(100%+10px)] data-[swipe-direction=left]:data-swipe-dismiss:data-ending-style:[--drawer-tx:calc(-100%-10px)]`,
};

const viewports: Record<Variant, string> = {
  default:
    "pointer-events-none fixed inset-0 z-50 flex has-data-[swipe-direction=down]:items-end has-data-[swipe-direction=down]:justify-center has-data-[swipe-direction=up]:items-start has-data-[swipe-direction=up]:justify-center has-data-[swipe-direction=right]:justify-end has-data-[swipe-direction=left]:justify-start",
  floating:
    "pointer-events-none fixed inset-0 z-50 flex p-2 has-data-[swipe-direction=down]:items-end has-data-[swipe-direction=down]:justify-center has-data-[swipe-direction=up]:items-start has-data-[swipe-direction=up]:justify-center has-data-[swipe-direction=right]:justify-end has-data-[swipe-direction=left]:justify-start",
};

export interface DrawerContentOwnProps {
  /**
   * `default` slides in flush against its edge; `floating` is a card 8px from the edges that fades in.
   * @remarks `"default" | "floating"`
   * @defaultValue "default"
   */
  variant?: Variant;
  /**
   * Shows the pill that says the drawer can be dragged. Hidden for left and right drawers.
   * @defaultValue true
   */
  showSwipeHandle?: boolean;
}

export type DrawerContentProps = DrawerContentOwnProps & BaseDrawer.Popup.Props;

function DrawerContent({
  variant = "default",
  showSwipeHandle = true,
  className,
  children,
  initialFocus,
  ...props
}: DrawerContentProps) {
  const panel = useRef<HTMLDivElement>(null);
  const modal = useContext(ModalContext);

  return (
    <DrawerPortal>
      {modal !== false && <DrawerOverlay variant={variant} />}
      <BaseDrawer.Viewport data-slot="drawer-viewport" className={viewports[variant]}>
        <BaseDrawer.Popup
          ref={panel}
          data-slot="drawer-content"
          data-variant={variant}
          initialFocus={initialFocus ?? ((type) => focusOnOpen(type, panel.current))}
          className={merge(cn(panelBase, panels[variant]), className)}
          {...props}
        >
          {showSwipeHandle && <DrawerSwipeHandle />}
          {/* The content scrolls and lets text be selected; the rest of the panel is a drag surface. */}
          <BaseDrawer.Content
            data-slot="drawer-body"
            className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)] transition-opacity duration-300 touch-auto group-data-nested-drawer-open/drawer:opacity-50 group-data-[swipe-direction=down]/drawer:mx-auto group-data-[swipe-direction=down]/drawer:w-full group-data-[swipe-direction=down]/drawer:max-w-lg group-data-[swipe-direction=up]/drawer:mx-auto group-data-[swipe-direction=up]/drawer:w-full group-data-[swipe-direction=up]/drawer:max-w-lg"
          >
            {children}
          </BaseDrawer.Content>
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </DrawerPortal>
  );
}

/** The drag pill. `DrawerContent` renders one unless `showSwipeHandle` is false. */
function DrawerSwipeHandle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-handle"
      aria-hidden="true"
      className={cn(
        "mx-auto mt-2.5 mb-1 h-1 w-10 shrink-0 rounded-full bg-muted-foreground/40 group-data-[swipe-direction=left]/drawer:hidden group-data-[swipe-direction=right]/drawer:hidden group-data-[swipe-direction=up]/drawer:order-last group-data-[swipe-direction=up]/drawer:mt-1 group-data-[swipe-direction=up]/drawer:mb-2.5 group-data-[variant=floating]/drawer:w-8",
        className,
      )}
      {...props}
    />
  );
}

function DrawerHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="drawer-header" className={cn("flex flex-col gap-1.5 p-4", className)} {...props} />;
}

function DrawerFooter({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="drawer-footer" className={cn("mt-auto flex flex-col gap-2 p-4", className)} {...props} />;
}

function DrawerTitle({ className, ...props }: BaseDrawer.Title.Props) {
  return (
    <BaseDrawer.Title
      data-slot="drawer-title"
      className={merge("text-base leading-snug font-semibold tracking-[-0.01em] text-balance", className)}
      {...props}
    />
  );
}

function DrawerDescription({ className, ...props }: BaseDrawer.Description.Props) {
  return (
    <BaseDrawer.Description
      data-slot="drawer-description"
      className={merge("text-sm leading-relaxed text-pretty text-muted-foreground", className)}
      {...props}
    />
  );
}

/** Wrap your app in it (with the two parts below) to make the page recede while a drawer is open. */
function DrawerProvider(props: BaseDrawer.Provider.Props) {
  return <BaseDrawer.Provider {...props} />;
}

/** The black the page recedes against. Place it right before `DrawerIndent`. */
function DrawerIndentBackground({ className, ...props }: BaseDrawer.IndentBackground.Props) {
  return (
    <BaseDrawer.IndentBackground
      data-slot="drawer-indent-background"
      className={merge("fixed inset-0 bg-black", className)}
      {...props}
    />
  );
}

/**
 * Your page. While a drawer or sheet is open it shrinks to 0.96 and drops 10px, around what is on
 * screen; while one is dragged away it grows back with the finger.
 */
function DrawerIndent({ className, style, onTransitionEnd, ...props }: BaseDrawer.Indent.Props) {
  const page = useRef<HTMLDivElement>(null);
  // The scroll position when a drawer opened, kept through the close so the page returns to where it left.
  const origin = useRef<number | null>(null);
  // True from opening until the page has settled back after the close. The clip stays on until then,
  // so the strip above the receded page doesn't fill in with off-screen content as the close starts.
  const settling = useRef(false);

  const settle = () => {
    const element = page.current;
    if (!element || element.hasAttribute("data-active") || !settling.current) return;
    settling.current = false;
    element.style.clipPath = "";
  };

  // A user who scrolls before the page has settled must never find content above it clipped.
  useEffect(() => {
    window.addEventListener("scroll", settle, { passive: true });
    return () => window.removeEventListener("scroll", settle);
  });

  return (
    <BaseDrawer.Indent
      ref={page}
      data-slot="drawer-indent"
      onTransitionEnd={(event) => {
        onTransitionEnd?.(event);
        if (event.target === event.currentTarget) settle();
      }}
      style={(state) => {
        if (state.active) {
          origin.current = window.scrollY;
          settling.current = true;
        }
        const own = typeof style === "function" ? style(state) : style;
        if (origin.current === null) return own;
        // With reduced motion the page never moves, so there is nothing to wait for.
        const keep =
          state.active || (settling.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
        return {
          transformOrigin: `50% ${origin.current}px`,
          // The top corners round at the top of the screen, not the top of the document.
          clipPath: keep ? `inset(${origin.current}px 0 0 0 round var(--recede-radius))` : undefined,
          ...own,
        };
      }}
      className={merge(
        `relative isolate min-h-dvh bg-background [--recede-follow:calc(1-clamp(0,calc(var(--drawer-swipe-progress,0)*100000),1))] [--recede-radius:calc(16px*(1-var(--drawer-swipe-progress,0)))] motion-reduce:[--recede-radius:0px] transition-[scale,translate] duration-[calc(337ms*var(--recede-follow))] data-active:duration-[calc(450ms*var(--recede-follow))] ${ease} data-active:[scale:calc(0.96+0.04*var(--drawer-swipe-progress,0))] data-active:[translate:0_calc(10px*(1-var(--drawer-swipe-progress,0)))] motion-reduce:transition-none motion-reduce:data-active:scale-100 motion-reduce:data-active:translate-y-0`,
        className,
      )}
      {...props}
    />
  );
}

export {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerIndent,
  DrawerIndentBackground,
  DrawerOverlay,
  DrawerPortal,
  DrawerProvider,
  DrawerSwipeHandle,
  DrawerTitle,
  DrawerTrigger,
};
