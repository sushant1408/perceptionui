"use client";

import { PanelLeft, Pin, PinOff } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/registry/perception/lib/utils";
import { Button } from "@/registry/perception/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/registry/perception/ui/sheet";
import { TooltipProvider } from "@/registry/perception/ui/tooltip";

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
      <TooltipProvider delay={0}>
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
          className={cn("group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-sidebar", className)}
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext.Provider>
  );
}

type Side = "left" | "right";
type Variant = "sidebar" | "floating" | "inset";
type Collapsible = "offcanvas" | "icon" | "peek" | "none";

/** Which collapse mode the nearest Sidebar uses, for parts that behave differently by mode. */
const SidebarModeContext = createContext<Collapsible>("offcanvas");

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

  const scheduleOpen = () => {
    clearTimeout(openTimer.current);
    openTimer.current = setTimeout(() => setPeeking(true), PEEK_OPEN_DELAY);
  };

  const peekHandlers = canPeek
    ? {
        onPointerDownCapture: (event: React.PointerEvent) => {
          lastPointer.current = event.pointerType;
        },
        onKeyDownCapture: () => {
          lastPointer.current = "keyboard";
        },
        onPointerEnter: (event: React.PointerEvent) => {
          if (event.pointerType === "touch") return;
          pointerInside.current = true;
          clearTimeout(closeTimer.current);
          if (!peeking) scheduleOpen();
        },
        // The sidebar opens once the pointer rests on it, so sweeping across it doesn't.
        onPointerMove: (event: React.PointerEvent) => {
          if (event.pointerType !== "touch" && !peeking) scheduleOpen();
        },
        onPointerLeave: (event: React.PointerEvent) => {
          if (event.pointerType === "touch") return;
          pointerInside.current = false;
          clearTimeout(openTimer.current);
          clearTimeout(closeTimer.current);
          closeTimer.current = setTimeout(() => {
            if (!menuOpen() && !keyboardFocusInside()) setPeeking(false);
          }, PEEK_CLOSE_DELAY);
        },
        onFocus: () => {
          if (lastPointer.current !== "touch") setPeeking(true);
        },
        onBlur: (event: React.FocusEvent) => {
          const next = event.relatedTarget as Node | null;
          if (!next || container.current?.contains(next) || pointerInside.current || menuOpen()) return;
          setPeeking(false);
        },
      }
    : {};

  if (collapsible === "none") {
    return (
      <SidebarModeContext.Provider value={collapsible}>
        <div
          data-slot="sidebar"
          data-state="expanded"
          data-collapsible=""
          data-variant={variant}
          data-side={side}
          className={cn("flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground", className)}
          {...props}
        >
          {children}
        </div>
      </SidebarModeContext.Provider>
    );
  }

  if (isMobile) {
    return (
      <SidebarModeContext.Provider value={collapsible}>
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
      </SidebarModeContext.Provider>
    );
  }

  const collapsed = state === "collapsed";
  const rail = collapsed && (collapsible === "icon" || (collapsible === "peek" && !showPeek));
  const offcanvas = collapsed && collapsible === "offcanvas";
  const padded = variant === "floating" || variant === "inset";
  const railWidth = padded ? "w-[calc(var(--sidebar-width-icon)+1rem)]" : "w-(--sidebar-width-icon)";

  return (
    <SidebarModeContext.Provider value={collapsible}>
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
            padded ? "p-2" : side === "left" ? "border-r border-sidebar-border" : "border-l border-sidebar-border",
            showPeek && variant === "sidebar" && (side === "left" ? "shadow-[12px_0_32px_-16px_oklch(0_0_0/0.35)]" : "shadow-[-12px_0_32px_-16px_oklch(0_0_0/0.35)]"),
            className,
          )}
          {...peekHandlers}
          {...props}
        >
          <div
            data-slot="sidebar-inner"
            className={cn(
              "flex size-full flex-col overflow-hidden bg-sidebar transition-[box-shadow]",
              motion,
              variant === "floating" &&
                "rounded-xl ring-1 ring-sidebar-border shadow-[0_1px_2px_oklch(0_0_0/0.04),0_4px_12px_-4px_oklch(0_0_0/0.08)]",
              variant === "floating" && showPeek && "shadow-[0_2px_4px_oklch(0_0_0/0.06),0_16px_40px_-8px_oklch(0_0_0/0.3)]",
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </SidebarModeContext.Provider>
  );
}

/** Opens and closes the sidebar, or the sheet on phones. Cmd+B does the same. */
function SidebarTrigger({ className, onClick, ...props }: ComponentProps<typeof Button>) {
  const { toggleSidebar, open, openMobile, isMobile } = useSidebar();
  return (
    <Button
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      aria-label="Toggle sidebar"
      aria-expanded={isMobile ? openMobile : open}
      className={className}
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...props}
    >
      <PanelLeft aria-hidden className="size-4" strokeWidth={1.75} />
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
        "peer-data-[variant=inset]:m-2 peer-data-[variant=inset]:rounded-xl peer-data-[variant=inset]:ring-1 peer-data-[variant=inset]:ring-sidebar-border",
        "peer-data-[variant=inset]:shadow-[0_1px_2px_oklch(0_0_0/0.04),0_4px_12px_-4px_oklch(0_0_0/0.08)]",
        "peer-data-[variant=inset]:bg-[color-mix(in_oklch,var(--background),var(--card)_75%)]",
        "peer-data-[variant=inset]:peer-data-[state=expanded]:peer-data-[side=left]:ml-0 peer-data-[variant=inset]:peer-data-[state=expanded]:peer-data-[side=right]:mr-0",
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
  const mode = useContext(SidebarModeContext);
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

export { Sidebar, SidebarInset, SidebarPin, SidebarProvider, SidebarRail, SidebarTrigger, useSidebar };
