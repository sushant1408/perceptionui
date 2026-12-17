import type { ControlsDef } from "./types";

/**
 * Every Customize panel, each loaded on its own, so a page downloads only the panel it shows and
 * the components that panel renders.
 */
export const controlsLoaders: Record<string, () => Promise<ControlsDef>> = {
  "accordion": () => import("./accordion.controls").then((m) => m.accordionControls),
  "alert": () => import("./alert.controls").then((m) => m.alertControls),
  "alert-dialog": () => import("./alert-dialog.controls").then((m) => m.alertDialogControls),
  "aspect-ratio": () => import("./aspect-ratio.controls").then((m) => m.aspectRatioControls),
  "avatar": () => import("./avatar.controls").then((m) => m.avatarControls),
  "button": () => import("./button.controls").then((m) => m.buttonControls),
  "calendar": () => import("./calendar.controls").then((m) => m.calendarControls),
  "card": () => import("./card.controls").then((m) => m.cardControls),
  "carousel": () => import("./carousel.controls").then((m) => m.carouselControls),
  "checkbox": () => import("./checkbox.controls").then((m) => m.checkboxControls),
  "code-block": () => import("./code-block.controls").then((m) => m.codeBlockControls),
  "color-picker": () => import("./color-picker.controls").then((m) => m.colorPickerControls),
  "combobox": () => import("./combobox.controls").then((m) => m.comboboxControls),
  "copy-button": () => import("./copy-button.controls").then((m) => m.copyButtonControls),
  "dialog": () => import("./dialog.controls").then((m) => m.dialogControls),
  "drawer": () => import("./drawer.controls").then((m) => m.drawerControls),
  "editable": () => import("./editable.controls").then((m) => m.editableControls),
  "field": () => import("./field.controls").then((m) => m.fieldControls),
  "hover-card": () => import("./hover-card.controls").then((m) => m.hoverCardControls),
  "image": () => import("./image.controls").then((m) => m.imageControls),
  "input": () => import("./input.controls").then((m) => m.inputControls),
  "input-otp": () => import("./input-otp.controls").then((m) => m.inputOTPControls),
  "item": () => import("./item.controls").then((m) => m.itemControls),
  "marquee": () => import("./marquee.controls").then((m) => m.marqueeControls),
  "number-field": () => import("./number-field.controls").then((m) => m.numberFieldControls),
  "number-ticker": () => import("./number-ticker.controls").then((m) => m.numberTickerControls),
  "password-input": () => import("./password-input.controls").then((m) => m.passwordInputControls),
  "pointer-text": () => import("./pointer-text.controls").then((m) => m.pointerTextControls),
  "popover": () => import("./popover.controls").then((m) => m.popoverControls),
  "radio-group": () => import("./radio-group.controls").then((m) => m.radioGroupControls),
  "rating": () => import("./rating.controls").then((m) => m.ratingControls),
  "resizable": () => import("./resizable.controls").then((m) => m.resizableControls),
  "rise-text": () => import("./rise-text.controls").then((m) => m.riseTextControls),
  "scroll-text": () => import("./scroll-text.controls").then((m) => m.scrollTextControls),
  "select": () => import("./select.controls").then((m) => m.selectControls),
  "sheet": () => import("./sheet.controls").then((m) => m.sheetControls),
  "skeleton": () => import("./skeleton.controls").then((m) => m.skeletonControls),
  "slider": () => import("./slider.controls").then((m) => m.sliderControls),
  "spinner": () => import("./spinner.controls").then((m) => m.spinnerControls),
  "switch": () => import("./switch.controls").then((m) => m.switchControls),
  "tabs": () => import("./tabs.controls").then((m) => m.tabsControls),
  "text-loop": () => import("./text-loop.controls").then((m) => m.textLoopControls),
  "text-reveal": () => import("./text-reveal.controls").then((m) => m.textRevealControls),
  "theme-switcher": () => import("./theme-switcher.controls").then((m) => m.themeSwitcherControls),
  "toggle": () => import("./toggle.controls").then((m) => m.toggleControls),
  "toggle-group": () => import("./toggle-group.controls").then((m) => m.toggleGroupControls),
  "tree-view": () => import("./tree-view.controls").then((m) => m.treeViewControls),
  "word-swap": () => import("./word-swap.controls").then((m) => m.wordSwapControls),
};

const panels = new Map<string, Promise<ControlsDef>>();

/**
 * Loads a panel once. When it resolves, the promise is marked fulfilled, so later renders read it
 * synchronously instead of suspending.
 */
export function loadPanel(name: string) {
  let panel = panels.get(name);
  if (!panel) {
    const load = controlsLoaders[name];
    if (!load) throw new Error(`No Customize controls named "${name}".`);
    const pending = load();
    // React's use() reads a promise marked this way without suspending.
    void pending.then((def) => Object.assign(pending, { status: "fulfilled", value: def }));
    panel = pending;
    panels.set(name, panel);
  }
  return panel;
}

let serverWarm = false;

/**
 * The server builds every page, so its first panel render loads every panel, and later pages
 * render theirs straight into the HTML. It starts on render, not import, so importing this file
 * does no work. Browsers load only the panel a page shows.
 */
export function warmPanelsOnServer() {
  if (serverWarm || typeof window !== "undefined") return;
  serverWarm = true;
  for (const name of Object.keys(controlsLoaders)) void loadPanel(name).catch(() => {});
}
