import { buttonControls } from "./button.controls";
import { checkboxControls } from "./checkbox.controls";
import { comboboxControls } from "./combobox.controls";
import { dialogControls } from "./dialog.controls";
import { fieldControls } from "./field.controls";
import { inputControls } from "./input.controls";
import { inputOTPControls } from "./input-otp.controls";
import { numberFieldControls } from "./number-field.controls";
import { popoverControls } from "./popover.controls";
import { radioGroupControls } from "./radio-group.controls";
import { selectControls } from "./select.controls";
import { sliderControls } from "./slider.controls";
import { switchControls } from "./switch.controls";
import { toggleControls } from "./toggle.controls";
import { toggleGroupControls } from "./toggle-group.controls";
import type { ControlsDef } from "./types";

/** Customize panels by name. Client-side, because a definition renders its preview. */
export const controlsIndex: Record<string, ControlsDef> = {
  button: buttonControls,
  checkbox: checkboxControls,
  combobox: comboboxControls,
  dialog: dialogControls,
  field: fieldControls,
  input: inputControls,
  "input-otp": inputOTPControls,
  "number-field": numberFieldControls,
  popover: popoverControls,
  "radio-group": radioGroupControls,
  select: selectControls,
  slider: sliderControls,
  switch: switchControls,
  toggle: toggleControls,
  "toggle-group": toggleGroupControls,
};
