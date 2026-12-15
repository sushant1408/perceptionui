"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { PanelLeftClose, PanelLeftOpen, Pin, PinOff } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/registry/perception/lib/utils";
import { Button } from "@/registry/perception/ui/button";
import { Input } from "@/registry/perception/ui/input";
import { Separator } from "@/registry/perception/ui/separator";
import { Sheet, SheetContent, SheetTitle } from "@/registry/perception/ui/sheet";
import { Skeleton } from "@/registry/perception/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/registry/perception/ui/tooltip";

const SIDEBAR_COOKIE_NAME = "sidebar_state";
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
const SIDEBAR_KEYBOARD_SHORTCUT = "b";
const MOBILE_QUERY = "(max-width: 767px)";
const PEEK_OPEN_DELAY = 120;
const PEEK_CLOSE_DELAY = 300;

// Width, position, margin and the labels' fade all move together.
const motion = "duration-220 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";

function subscribeToMobile(onChange: () => void) {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Whether the window is phone-sized (below 768px). Always `false` on the server. */
function useIsMobile() {
  return useSyncExternalStore(
    subscribeToMobile,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
}

type SidebarContextValue = {
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  /** A `peek` sidebar that is collapsed but showing over the page. */
  peeking: boolean;
  setPeeking: (peeking: boolean) => void;
  toggleSidebar: () => void;
  mobileWidth: string;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) throw new Error("useSidebar must be used within a SidebarProvider.");
  return context;
}

function isTextField(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || target.matches("input, textarea, select");
}

export interface SidebarProviderOwnProps {
  /**
   * Whether it starts open. Read the `sidebar_state` cookie on the server and pass it here, so the
   * page loads in the state the visitor left it.
   * @defaultValue true
   */
  defaultOpen?: boolean;
  /** Whether it's open, for a controlled sidebar. */
  open?: boolean;
  /** Called with the new state whenever it opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

/**
 * Holds the sidebar's state for the page: open or collapsed, the phone sheet, and the Cmd+B shortcut.
 * Every change is written to the `sidebar_state` cookie for the app to read on its next load.
 */
function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  className,
  style,
  children,
  ...props
}: SidebarProviderOwnProps & ComponentProps<"div">) {
  const isMobile = useIsMobile();
  const [openMobile, setOpenMobile] = useState(false);
  const [peeking, setPeeking] = useState(false);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (onOpenChange) onOpenChange(next);
      if (openProp === undefined) setUncontrolledOpen(next);
      if (next) setPeeking(false);
      document.cookie = `${SIDEBAR_COOKIE_NAME}=${next}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
    },
    [onOpenChange, openProp],
  );

  const toggleSidebar = useCallback(() => {
    if (isMobile) setOpenMobile((value) => !value);
    else setOpen(!open);
  }, [isMobile, open, setOpen]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== SIDEBAR_KEYBOARD_SHORTCUT || !(event.metaKey || event.ctrlKey)) return;
      // Cmd+B in a text field is bold, or just a "b": it belongs to the field.
      if (event.altKey || event.shiftKey || isTextField(event.target)) return;
      event.preventDefault();
      toggleSidebar();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleSidebar]);

  const mobileWidth = String((style as Record<string, unknown> | undefined)?.["--sidebar-width-mobile"] ?? "18rem");

  const value = useMemo<SidebarContextValue>(
    () => ({
      state: open ? "expanded" : "collapsed",
      open,
      setOpen,
      openMobile,
      setOpenMobile,
      isMobile,
      peeking,
      setPeeking,
      toggleSidebar,
      mobileWidth,
    }),
    [open, setOpen, openMobile, isMobile, peeking, toggleSidebar, mobileWidth],
  );

  return (
    <SidebarContext.Provider value={value}>
      <div
          data-slot="sidebar-wrapper"
          style={
            {
              "--sidebar-width": "16rem",
              "--sidebar-width-icon": "3rem",
              "--sidebar-width-mobile": "18rem",
              ...style,
            } as CSSProperties
          }
          className={cn("group/sidebar-wrapper flex min-h-svh w-full md:has-data-[variant=inset]:bg-sidebar", className)}
          {...props}
        >
          {children}
        </div>
    </SidebarContext.Provider>
  );
}

type Side = "left" | "right";
type Variant = "sidebar" | "floating" | "inset";
type Collapsible = "offcanvas" | "icon" | "peek" | "none";

/** The nearest Sidebar's mode and side, and whether it is showing as an icon rail right now. */
const SidebarStateContext = createContext<{ mode: Collapsible; side: Side; rail: boolean }>({
  mode: "offcanvas",
  side: "left",
  rail: false,
});

export interface SidebarOwnProps {
  /**
   * The edge it sits on.
   * @remarks `"left" | "right"`
   * @defaultValue "left"
   */
  side?: Side;
  /**
   * `sidebar` is flush with its edge; `floating` is a card 8px from the window's edges; `inset` sits on
   * the sidebar surface and turns `SidebarInset` into a lifted card.
   * @remarks `"sidebar" | "floating" | "inset"`
   * @defaultValue "sidebar"
   */
  variant?: Variant;
  /**
   * How it collapses: `offcanvas` slides off its edge; `icon` narrows to a rail of icons; `peek`
   * narrows to the rail and opens over the page while pointed at or focused; `none` stays open.
   * @remarks `"offcanvas" | "icon" | "peek" | "none"`
   * @defaultValue "offcanvas"
   */
  collapsible?: Collapsible;
}

function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  className,
  children,
  // The peek listens on these; a consumer's own handlers run after the peek's.
  onPointerDownCapture,
  onKeyDownCapture,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: SidebarOwnProps & ComponentProps<"div">) {
  const { isMobile, state, openMobile, setOpenMobile, peeking, setPeeking, mobileWidth } = useSidebar();
  const container = useRef<HTMLDivElement>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastPointer = useRef("mouse");
  const pointerInside = useRef(false);

  const canPeek = collapsible === "peek" && state === "collapsed" && !isMobile;
  const showPeek = canPeek && peeking;

  // A menu opened from the sidebar marks its trigger; while one is open the sidebar stays.
  const menuOpen = () => Boolean(container.current?.querySelector("[data-popup-open]"));
  const keyboardFocusInside = () => {
    const active = document.activeElement;
    if (!container.current || !active || !container.current.contains(active)) return false;
    try {
      return active.matches(":focus-visible");
    } catch {
      return true;
    }
  };

  const clearTimers = () => {
    clearTimeout(openTimer.current);
    clearTimeout(closeTimer.current);
  };
  useEffect(() => clearTimers, []);

  // A collapsed peek sidebar closes on Escape or a click outside, unless a menu from it is open.
  useEffect(() => {
    if (!showPeek) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !menuOpen()) setPeeking(false);
    }
    function onPointerDown(event: PointerEvent) {
      if (container.current?.contains(event.target as Node) || menuOpen()) return;
      setPeeking(false);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [showPeek, setPeeking]);

  // A menu inside a peek holds it open. When the menu closes and the pointer has gone, start the close.
  useEffect(() => {
    const node = container.current;
    if (!showPeek || !node) return;
    let wasOpen = menuOpen();
    const observer = new MutationObserver(() => {
      const open = menuOpen();
      if (wasOpen && !open && !pointerInside.current) {
        clearTimeout(closeTimer.current);
        closeTimer.current = setTimeout(() => {
          if (!pointerInside.current && !menuOpen() && !keyboardFocusInside()) setPeeking(false);
        }, PEEK_CLOSE_DELAY);
      }
      wasOpen = open;
    });
    observer.observe(node, { subtree: true, attributes: true, attributeFilter: ["data-popup-open"] });
    return () => observer.disconnect();
  }, [showPeek, setPeeking]);

  const scheduleOpen = () => {
    clearTimeout(openTimer.current);
    openTimer.current = setTimeout(() => setPeeking(true), PEEK_OPEN_DELAY);
  };

  const peekHandlers: ComponentProps<"div"> = {
    onPointerDownCapture: (event) => {
      if (canPeek) lastPointer.current = event.pointerType;
      onPointerDownCapture?.(event);
    },
    onKeyDownCapture: (event) => {
      if (canPeek) lastPointer.current = "keyboard";
      onKeyDownCapture?.(event);
    },
    onPointerEnter: (event) => {
      if (canPeek && event.pointerType !== "touch") {
        pointerInside.current = true;
        clearTimeout(closeTimer.current);
        if (!peeking) scheduleOpen();
      }
      onPointerEnter?.(event);
    },
    // The sidebar opens once the pointer rests on it, so sweeping across it doesn't.
    onPointerMove: (event) => {
      if (canPeek && event.pointerType !== "touch" && !peeking) scheduleOpen();
      onPointerMove?.(event);
    },
    onPointerLeave: (event) => {
      if (canPeek && event.pointerType !== "touch") {
        pointerInside.current = false;
        clearTimeout(openTimer.current);
        clearTimeout(closeTimer.current);
        closeTimer.current = setTimeout(() => {
          if (!menuOpen() && !keyboardFocusInside()) setPeeking(false);
        }, PEEK_CLOSE_DELAY);
      }
      onPointerLeave?.(event);
    },
    onFocus: (event) => {
      if (canPeek && lastPointer.current !== "touch") setPeeking(true);
      onFocus?.(event);
    },
    onBlur: (event) => {
      const next = event.relatedTarget as Node | null;
      const stays = !next || container.current?.contains(next) || pointerInside.current || menuOpen();
      if (canPeek && !stays) setPeeking(false);
      onBlur?.(event);
    },
  };

  const padded = variant === "floating" || variant === "inset";
  // The look: padding around a card for floating and inset, a border on the inner edge for sidebar.
  const lookClasses = padded ? "p-2" : side === "left" ? "border-r border-sidebar-border" : "border-l border-sidebar-border";
  const innerClasses = cn(
    "flex size-full flex-col overflow-hidden bg-sidebar",
    variant === "floating" && "rounded-xl ring-1 ring-sidebar-border shadow-[0_1px_2px_oklch(0_0_0/0.04),0_4px_12px_-4px_oklch(0_0_0/0.08)]",
  );

  if (collapsible === "none") {
    return (
      <SidebarStateContext.Provider value={{ mode: collapsible, side, rail: false }}>
        <div
          data-slot="sidebar"
          data-state="expanded"
          data-collapsible=""
          data-variant={variant}
          data-side={side}
          className={cn("peer flex h-full w-(--sidebar-width) shrink-0 flex-col text-sidebar-foreground", lookClasses, className)}
          {...peekHandlers}
          {...props}
        >
          <div data-slot="sidebar-inner" className={innerClasses}>
            {children}
          </div>
        </div>
      </SidebarStateContext.Provider>
    );
  }

  if (isMobile) {
    return (
      <SidebarStateContext.Provider value={{ mode: collapsible, side, rail: false }}>
        <Sheet open={openMobile} onOpenChange={setOpenMobile}>
          <SheetContent
            side={side}
            showCloseButton={false}
            data-mobile="true"
            style={{ "--sidebar-width": mobileWidth } as CSSProperties}
            className="w-(--sidebar-width) max-w-[calc(100vw-3rem)] bg-sidebar text-sidebar-foreground sm:max-w-none"
          >
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <div data-slot="sidebar" data-state="expanded" data-collapsible="" data-variant={variant} data-side={side} className="group flex h-full w-full flex-col">
              {children}
            </div>
          </SheetContent>
        </Sheet>
      </SidebarStateContext.Provider>
    );
  }

  const collapsed = state === "collapsed";
  const rail = collapsed && (collapsible === "icon" || (collapsible === "peek" && !showPeek));
  const offcanvas = collapsed && collapsible === "offcanvas";
  const railWidth = padded ? "w-[calc(var(--sidebar-width-icon)+1rem)]" : "w-(--sidebar-width-icon)";

  return (
    <SidebarStateContext.Provider value={{ mode: collapsible, side, rail }}>
      <div
        data-slot="sidebar"
        data-state={state}
        // What collapsed looks like: a resting peek sidebar is an icon rail, so `icon` styles apply to it.
        data-collapsible={offcanvas ? "offcanvas" : rail ? "icon" : ""}
        data-mode={collapsible}
        data-variant={variant}
        data-side={side}
        data-peeking={showPeek ? "true" : undefined}
        className="group peer hidden text-sidebar-foreground md:block"
      >
        {/* Holds the sidebar's place in the layout. A peeking sidebar keeps the rail's place. */}
        <div
          data-slot="sidebar-gap"
          className={cn(
            "relative bg-transparent transition-[width]",
            motion,
            offcanvas ? "w-0" : collapsed && collapsible !== "offcanvas" ? railWidth : "w-(--sidebar-width)",
          )}
        />
        <div
          ref={container}
          data-slot="sidebar-container"
          className={cn(
            "fixed inset-y-0 hidden h-svh transition-[left,right,width,box-shadow] md:flex",
            motion,
            showPeek ? "z-20" : "z-10",
            rail ? railWidth : "w-(--sidebar-width)",
            side === "left"
              ? offcanvas
                ? "left-[calc(var(--sidebar-width)*-1)]"
                : "left-0"
              : offcanvas
                ? "right-[calc(var(--sidebar-width)*-1)]"
                : "right-0",
            lookClasses,
            showPeek && variant === "sidebar" && (side === "left" ? "shadow-[12px_0_32px_-16px_oklch(0_0_0/0.35)]" : "shadow-[-12px_0_32px_-16px_oklch(0_0_0/0.35)]"),
            className,
          )}
          // Slid off its edge, it leaves the tab order and the accessibility tree.
          inert={offcanvas || undefined}
          {...peekHandlers}
          {...props}
        >
          <div
            data-slot="sidebar-inner"
            className={cn(
              innerClasses,
              "transition-[box-shadow]",
              motion,
              variant === "floating" && showPeek && "shadow-[0_2px_4px_oklch(0_0_0/0.06),0_16px_40px_-8px_oklch(0_0_0/0.3)]",
            )}
          >
            {/* Labels beside a rail's icons show at once; tooltips elsewhere in the app keep their delay. */}
            <TooltipProvider delay={0}>{children}</TooltipProvider>
          </div>
        </div>
      </div>
    </SidebarStateContext.Provider>
  );
}

/** Opens and closes the sidebar, or the sheet on phones. Cmd+B does the same. */
/** The trigger's two icons: an icon swap, 200ms out of the Glide ease, instant with reduced motion. */
const triggerIcon =
  "absolute inset-0 size-4 transition-[opacity,scale,filter] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";

function SidebarTrigger({ className, onClick, ...props }: ComponentProps<typeof Button>) {
  const { toggleSidebar, open, openMobile, isMobile } = useSidebar();
  return (
    <Button
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      aria-label="Toggle sidebar"
      aria-expanded={isMobile ? openMobile : open}
      className={cn("group/sidebar-trigger", className)}
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...props}
    >
      {/* Both icons stay mounted and cross-fade, so a quick second click reverses the swap mid-way. */}
      <span className="relative size-4">
        <PanelLeftClose
          data-slot="sidebar-trigger-close"
          aria-hidden
          strokeWidth={1.75}
          className={cn(triggerIcon, "scale-50 opacity-0 blur-[2px]", "group-aria-expanded/sidebar-trigger:opacity-100 group-aria-expanded/sidebar-trigger:scale-100 group-aria-expanded/sidebar-trigger:blur-none")}
        />
        <PanelLeftOpen
          data-slot="sidebar-trigger-open"
          aria-hidden
          strokeWidth={1.75}
          className={cn(triggerIcon, "group-aria-expanded/sidebar-trigger:opacity-0 group-aria-expanded/sidebar-trigger:scale-50 group-aria-expanded/sidebar-trigger:blur-[2px]")}
        />
      </span>
    </Button>
  );
}

/**
 * A 16px strip along the sidebar's inner edge that collapses or expands it on click. Fine pointers
 * only, and out of the tab order: the trigger and Cmd+B cover the keyboard.
 */
function SidebarRail({ className, ...props }: ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar();
  return (
    <button
      type="button"
      data-slot="sidebar-rail"
      aria-label="Toggle sidebar"
      title="Toggle sidebar"
      tabIndex={-1}
      onClick={toggleSidebar}
      className={cn(
        "absolute inset-y-0 z-20 hidden w-4 cursor-pointer pointer-fine:flex",
        "after:absolute after:inset-y-0 after:left-1/2 after:w-px after:transition-colors after:duration-150 hover:after:bg-sidebar-border",
        "group-data-[side=left]:-right-2 group-data-[side=right]:-left-2",
        "group-data-[side=left]:cursor-w-resize group-data-[side=right]:cursor-e-resize",
        "group-data-[side=left]:group-data-[state=collapsed]:cursor-e-resize group-data-[side=right]:group-data-[state=collapsed]:cursor-w-resize",
        "group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full",
        "group-data-[side=left]:group-data-[collapsible=offcanvas]:-right-4 group-data-[side=right]:group-data-[collapsible=offcanvas]:-left-4",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The page beside the sidebar. With `variant="inset"` it becomes a lifted card with an 8px margin;
 * the margin on the sidebar's side goes to 0 while the sidebar is open.
 */
function SidebarInset({ className, ...props }: ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        "relative flex w-full min-w-0 flex-1 flex-col bg-background transition-[margin]",
        motion,
        // From md only: on phones the sidebar is a sheet, so the server HTML must not paint the card.
        "md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:ring-1 md:peer-data-[variant=inset]:ring-sidebar-border",
        "md:peer-data-[variant=inset]:shadow-[0_1px_2px_oklch(0_0_0/0.04),0_4px_12px_-4px_oklch(0_0_0/0.08)]",
        "md:peer-data-[variant=inset]:bg-[color-mix(in_oklch,var(--background),var(--card)_75%)]",
        "md:peer-data-[variant=inset]:peer-data-[state=expanded]:peer-data-[side=left]:ml-0 md:peer-data-[variant=inset]:peer-data-[state=expanded]:peer-data-[side=right]:mr-0",
        className,
      )}
      {...props}
    />
  );
}

/**
 * For `collapsible="peek"`: keeps a peeking sidebar open, or lets a kept one go back to peeking.
 * It shows only while the sidebar is open or peeking.
 */
function SidebarPin({ className, onClick, ...props }: ComponentProps<typeof Button>) {
  const { state, peeking, setOpen, setPeeking, isMobile } = useSidebar();
  const { mode } = useContext(SidebarStateContext);
  if (mode !== "peek" || isMobile || (state === "collapsed" && !peeking)) return null;
  const pinned = state === "expanded";
  return (
    <Button
      data-slot="sidebar-pin"
      variant="ghost"
      size="icon-sm"
      aria-label={pinned ? "Unpin" : "Keep open"}
      className={className}
      onClick={(event) => {
        onClick?.(event);
        if (pinned) {
          setOpen(false);
          // It stays out under the pointer and closes when the pointer leaves, like any peek.
          setPeeking(true);
        } else {
          setOpen(true);
        }
      }}
      {...props}
    >
      {pinned ? (
        <PinOff aria-hidden className="size-4" strokeWidth={1.75} />
      ) : (
        <Pin aria-hidden className="size-4" strokeWidth={1.75} />
      )}
    </Button>
  );
}

function SidebarHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="sidebar-header" className={cn("flex flex-col gap-2 p-2", className)} {...props} />;
}

function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" className={cn("flex flex-col gap-2 p-2", className)} {...props} />;
}

function SidebarSeparator({ className, ...props }: ComponentProps<typeof Separator>) {
  return <Separator data-slot="sidebar-separator" className={cn("mx-2 w-auto bg-sidebar-border", className)} {...props} />;
}

function SidebarInput({ className, ...props }: ComponentProps<typeof Input>) {
  return <Input data-slot="sidebar-input" className={cn("bg-background shadow-none", className)} {...props} />;
}

/** The part that scrolls. The header and footer stay put around it. */
function SidebarContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-auto overscroll-contain [scrollbar-width:thin] group-data-[collapsible=icon]:overflow-hidden",
        className,
      )}
      {...props}
    />
  );
}

function SidebarGroup({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="sidebar-group" className={cn("relative flex w-full min-w-0 flex-col p-2", className)} {...props} />;
}

/** A group's heading. In icon modes it fades out and gives its height back. */
function SidebarGroupLabel({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        "data-slot": "sidebar-group-label",
        className: cn(
          "flex h-8 shrink-0 items-center gap-2 rounded-lg px-2 text-xs font-medium text-sidebar-foreground/70 [&>svg]:size-4 [&>svg]:shrink-0",
          "transition-[margin,opacity,background-color,outline-color,box-shadow] duration-220 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
          "group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0",
          className,
        ),
      } as ComponentProps<"div">,
      props,
    ),
  });
}

/** A small button beside a group's label, such as "Add project". Give it an `aria-label`. */
function SidebarGroupAction({ className, render, ...props }: useRender.ComponentProps<"button">) {
  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        "data-slot": "sidebar-group-action",
        type: render ? undefined : "button",
        className: cn(
          "absolute top-3.5 right-3 flex size-5 items-center justify-center rounded-md text-sidebar-foreground/70 touch-manipulation [&>svg]:size-4 [&>svg]:shrink-0",
          "transition-[background-color,color,outline-color,box-shadow] duration-150 ease-out outline-1 -outline-offset-1 outline-transparent hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
          "after:absolute after:-inset-1.5 pointer-coarse:after:-inset-3 group-data-[collapsible=icon]:hidden",
          className,
        ),
      } as ComponentProps<"button">,
      props,
    ),
  });
}

function SidebarGroupContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="sidebar-group-content" className={cn("w-full text-sm", className)} {...props} />;
}

function SidebarMenu({ className, ...props }: ComponentProps<"ul">) {
  return <ul data-slot="sidebar-menu" className={cn("flex w-full min-w-0 flex-col gap-0.5", className)} {...props} />;
}

function SidebarMenuItem({ className, ...props }: ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" className={cn("group/menu-item relative", className)} {...props} />;
}

// In a rail, a row becomes a 32px square around its icon, so a hover never shows a cut-off bar.
// Everything after the leading icon, logo or avatar fades on the sidebar's own timing.
const menuButtonBase =
  "peer/menu-button relative flex w-full min-w-0 items-center gap-2 overflow-hidden rounded-lg p-2 text-left text-sm touch-manipulation " +
  "transition-[width,height,padding,background-color,color,outline-color,box-shadow] duration-220 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none " +
  "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 " +
  "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent data-popup-open:bg-sidebar-accent " +
  "data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground " +
  "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 " +
  "group-has-data-[slot=sidebar-menu-action]/menu-item:pr-8 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0 " +
  "[&>:not(:first-child)]:transition-opacity [&>:not(:first-child)]:duration-220 group-data-[collapsible=icon]:[&>:not(:first-child)]:opacity-0 " +
  "h-8 pointer-coarse:h-11 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2!";

const menuButtonSizes = {
  sm: "h-7 text-xs",
  default: "",
  lg: "h-12 pointer-coarse:h-12 group-data-[collapsible=icon]:p-0!",
} as const;

const menuButtonVariants = {
  default: "",
  outline:
    "bg-background shadow-[0_0_0_1px_var(--sidebar-border)] hover:shadow-[0_0_0_1px_var(--sidebar-accent)] focus-visible:shadow-none",
} as const;

export interface SidebarMenuButtonOwnProps {
  /**
   * Marks the row for the current page.
   * @defaultValue false
   */
  isActive?: boolean;
  /**
   * `sm` is 28px, `default` 32px and `lg` 48px, for a header or footer row with an avatar. Rows grow to
   * 44px on touch screens.
   * @remarks `"default" | "sm" | "lg"`
   * @defaultValue "default"
   */
  size?: keyof typeof menuButtonSizes;
  /**
   * `outline` draws a ring around the row.
   * @remarks `"default" | "outline"`
   * @defaultValue "default"
   */
  variant?: keyof typeof menuButtonVariants;
  /** A label shown beside the row while the sidebar is an icon rail. A string, or TooltipContent props. */
  tooltip?: string | ComponentProps<typeof TooltipContent>;
}

/** A row in a menu. Pass `render={<a href="..." />}` to make it a link. */
function SidebarMenuButton({
  isActive = false,
  size = "default",
  variant = "default",
  tooltip,
  className,
  render,
  onClick,
  ...props
}: SidebarMenuButtonOwnProps & useRender.ComponentProps<"button">) {
  const { setOpen, setPeeking } = useSidebar();
  const { mode, side, rail } = useContext(SidebarStateContext);

  const element = useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        "data-slot": "sidebar-menu-button",
        "data-size": size,
        "data-active": isActive ? "" : undefined,
        type: render ? undefined : "button",
        className: cn(menuButtonBase, menuButtonSizes[size], menuButtonVariants[variant], className),
        onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
          // A sub-menu's trigger, clicked in a rail: the sidebar opens first, so the sub-menu has room.
          // A menu's trigger also reports aria-expanded, but its menu opens beside the rail instead.
          const expanded = event.currentTarget.getAttribute("aria-expanded");
          if (rail && expanded !== null && !event.currentTarget.hasAttribute("aria-haspopup")) {
            if (mode === "peek") setPeeking(true);
            else setOpen(true);
            // Already open behind the rail: show it rather than close it.
            if (expanded === "true") return;
          }
          onClick?.(event);
        },
      } as ComponentProps<"button">,
      props,
    ),
  });

  if (!tooltip) return element;
  const content = typeof tooltip === "string" ? { children: tooltip } : tooltip;
  return (
    // Only an icon rail needs labels beside it; a peek rail opens instead.
    <Tooltip disabled={!rail || mode !== "icon"}>
      <TooltipTrigger render={element} />
      <TooltipContent side={side === "left" ? "right" : "left"} align="center" {...content} />
    </Tooltip>
  );
}

export interface SidebarMenuActionOwnProps {
  /**
   * With a mouse, show the action only while its row is hovered, focused or its menu is open. On touch
   * screens it always shows.
   * @defaultValue false
   */
  showOnHover?: boolean;
}

/** A button at the end of a row, usually opening a menu for it. Give it an `aria-label`. */
function SidebarMenuAction({
  showOnHover = false,
  className,
  render,
  ...props
}: SidebarMenuActionOwnProps & useRender.ComponentProps<"button">) {
  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        "data-slot": "sidebar-menu-action",
        type: render ? undefined : "button",
        className: cn(
          "absolute top-1/2 right-1 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-sidebar-foreground/70 touch-manipulation [&>svg]:size-4 [&>svg]:shrink-0",
          "transition-[opacity,background-color,color,outline-color,box-shadow] duration-150 ease-out outline-1 -outline-offset-1 outline-transparent hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 data-popup-open:bg-sidebar-accent",
          "after:absolute after:-inset-1 pointer-coarse:after:-inset-2.5 group-data-[collapsible=icon]:hidden",
          showOnHover &&
            "pointer-fine:opacity-0 pointer-fine:group-hover/menu-item:opacity-100 pointer-fine:group-focus-within/menu-item:opacity-100 pointer-fine:data-popup-open:opacity-100",
          className,
        ),
      } as ComponentProps<"button">,
      props,
    ),
  });
}

/** A count at the end of a row. */
function SidebarMenuBadge({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      className={cn(
        "pointer-events-none absolute top-1/2 right-1.5 flex h-5 min-w-5 -translate-y-1/2 items-center justify-center rounded-md px-1 text-xs font-medium tabular-nums text-sidebar-foreground/70 select-none",
        "peer-hover/menu-button:text-sidebar-accent-foreground peer-data-active/menu-button:text-sidebar-accent-foreground group-data-[collapsible=icon]:hidden",
        className,
      )}
      {...props}
    />
  );
}

// A stable width per skeleton row, from React's id: the server and the browser draw the same widths.
function skeletonWidth(id: string) {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return `${50 + (hash % 41)}%`;
}

export interface SidebarMenuSkeletonOwnProps {
  /**
   * Draws a square where the row's icon will be.
   * @defaultValue false
   */
  showIcon?: boolean;
}

/** A row-shaped placeholder while a menu loads. Each row gets its own width between 50 and 90%. */
function SidebarMenuSkeleton({ showIcon = false, className, ...props }: SidebarMenuSkeletonOwnProps & ComponentProps<"div">) {
  const width = skeletonWidth(useId());
  return (
    <div
      data-slot="sidebar-menu-skeleton"
      className={cn("flex h-8 items-center gap-2 rounded-lg px-2 pointer-coarse:h-11", className)}
      {...props}
    >
      {showIcon && <Skeleton className="size-4 rounded-md" />}
      <Skeleton
        data-slot="sidebar-menu-skeleton-text"
        className="h-4 flex-1 transition-opacity duration-220 group-data-[collapsible=icon]:opacity-0 motion-reduce:transition-none"
        style={{ maxWidth: width }}
      />
    </div>
  );
}

/** A nested menu under a row, with a line down its side. It hides in icon modes. */
function SidebarMenuSub({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      className={cn(
        "mx-3.5 flex min-w-0 translate-x-px flex-col gap-0.5 border-l border-sidebar-border px-2.5 py-0.5 group-data-[collapsible=icon]:hidden",
        className,
      )}
      {...props}
    />
  );
}

function SidebarMenuSubItem({ className, ...props }: ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-sub-item" className={cn("group/menu-sub-item relative", className)} {...props} />;
}

export interface SidebarMenuSubButtonOwnProps {
  /**
   * Marks the row for the current page.
   * @defaultValue false
   */
  isActive?: boolean;
  /**
   * Text size: `sm` is 12px, `md` 14px.
   * @remarks `"sm" | "md"`
   * @defaultValue "md"
   */
  size?: "sm" | "md";
}

/** A row in a sub-menu. It's a link: give it an `href`, or `render` your router's link. */
function SidebarMenuSubButton({
  isActive = false,
  size = "md",
  className,
  render,
  ...props
}: SidebarMenuSubButtonOwnProps & useRender.ComponentProps<"a">) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        "data-slot": "sidebar-menu-sub-button",
        "data-size": size,
        "data-active": isActive ? "" : undefined,
        className: cn(
          "flex h-7 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-md px-2 text-sidebar-foreground touch-manipulation pointer-coarse:h-11 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0",
          "transition-[background-color,color,outline-color,box-shadow] duration-150 ease-out outline-1 -outline-offset-1 outline-transparent hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
          "data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground aria-disabled:pointer-events-none aria-disabled:opacity-50",
          size === "sm" ? "text-xs" : "text-sm",
          "group-data-[collapsible=icon]:hidden",
          className,
        ),
      } as ComponentProps<"a">,
      props,
    ),
  });
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarPin,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
};
