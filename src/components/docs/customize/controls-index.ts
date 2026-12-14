import type { ControlsDef } from "./types";

/**
 * Every Customize panel, each loaded on its own, so a page downloads only the panel it shows and
 * the components that panel renders.
 */
export const controlsLoaders: Record<string, () => Promise<ControlsDef>> = {
  "button": () => import("./button.controls").then((m) => m.buttonControls),
  "checkbox": () => import("./checkbox.controls").then((m) => m.checkboxControls),
  "combobox": () => import("./combobox.controls").then((m) => m.comboboxControls),
  "dialog": () => import("./dialog.controls").then((m) => m.dialogControls),
  "field": () => import("./field.controls").then((m) => m.fieldControls),
  "input": () => import("./input.controls").then((m) => m.inputControls),
  "input-otp": () => import("./input-otp.controls").then((m) => m.inputOTPControls),
  "number-field": () => import("./number-field.controls").then((m) => m.numberFieldControls),
  "popover": () => import("./popover.controls").then((m) => m.popoverControls),
  "radio-group": () => import("./radio-group.controls").then((m) => m.radioGroupControls),
  "select": () => import("./select.controls").then((m) => m.selectControls),
  "slider": () => import("./slider.controls").then((m) => m.sliderControls),
  "switch": () => import("./switch.controls").then((m) => m.switchControls),
  "toggle": () => import("./toggle.controls").then((m) => m.toggleControls),
  "toggle-group": () => import("./toggle-group.controls").then((m) => m.toggleGroupControls),
};
