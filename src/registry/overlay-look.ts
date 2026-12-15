/**
 * The Recede and Floating looks Sheet and Drawer share (spec, "Decided in Batch 3"). Both files
 * write these classes out (each must stand alone when copied); both test files check them here, so
 * a class that drifts in one fails its own tests.
 */
const ease = "ease-[cubic-bezier(0.32,0.72,0,1)]";

export const recedePanelClasses = [
  "bg-popover",
  "text-popover-foreground",
  "shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_2px_4px_oklch(0_0_0/0.04),0_12px_32px_-8px_oklch(0_0_0/0.18),0_32px_64px_-16px_oklch(0_0_0/0.16)]",
  "dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.09)]",
  "transition-[transform,opacity]",
  "duration-450",
  ease,
  "data-swiping:duration-0",
  "data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*337ms)]",
  "motion-reduce:transition-[opacity]",
  "motion-reduce:duration-150",
  "motion-reduce:data-ending-style:duration-150",
] as const;

export const floatingPanelClasses = ["rounded-2xl", "duration-380", "data-starting-style:opacity-0", "data-ending-style:opacity-0"] as const;

export const recedeBackdropClasses = [
  "fixed",
  "inset-0",
  "bg-black/35",
  "transition-opacity",
  "duration-450",
  ease,
  "data-starting-style:opacity-0",
  "data-ending-style:opacity-0",
  "data-swiping:duration-0",
  "motion-reduce:duration-150",
  "motion-reduce:data-ending-style:duration-150",
] as const;

export const floatingBackdropClasses = ["bg-black/40", "backdrop-blur-xs", "duration-380"] as const;
