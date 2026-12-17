import { expect } from "vitest";

/**
 * The one look every popup shares: Popover, Hover Card, Select, Combobox, Autocomplete, the menus and
 * Navigation Menu. Each popup's tests call `expectPopupLook` on its open popup, so a class that drifts
 * in one file fails there.
 */
export const popupSurfaceClasses: string[] = [
  "rounded-xl",
  "bg-popover",
  "text-popover-foreground",
  "shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_2px_4px_oklch(0_0_0/0.04),0_12px_32px_-8px_oklch(0_0_0/0.18)]",
  "dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.09)]",
  "transition-opacity",
  "duration-120",
  "ease-out",
  "data-starting-style:opacity-0",
  "data-ending-style:opacity-0",
];

export const popupItemClasses = [
  "h-8",
  "rounded-lg",
  "px-2",
  "text-sm",
  "gap-2",
  "pointer-coarse:h-11",
  "pointer-coarse:text-base",
  "data-highlighted:bg-accent",
  "data-highlighted:text-accent-foreground",
  "data-disabled:opacity-50",
  "data-disabled:pointer-events-none",
] as const;

function classesOf(element: Element) {
  return (element.getAttribute("class") ?? "").split(/\s+/);
}

const fadeClasses = ["transition-opacity", "duration-120", "ease-out"];

/**
 * `fade: false` is for a popup that also animates its size (Navigation Menu): Tailwind gives one
 * element one duration, so it writes the 120ms fade into its own `transition` value instead.
 */
export function expectPopupLook(popup: Element, options: { item?: Element; padding?: string | null; fade?: boolean } = {}) {
  const surface = classesOf(popup);
  const expected = popupSurfaceClasses.filter((name) => options.fade !== false || !fadeClasses.includes(name));
  if (options.padding !== null) expected.push(options.padding ?? "p-1");
  for (const name of expected) {
    expect(surface, `popup: ${name}`).toContain(name);
  }
  if (options.item) {
    const item = classesOf(options.item);
    for (const name of popupItemClasses) expect(item, `item: ${name}`).toContain(name);
  }
}
