import { buttonControls } from "./button.controls";
import { dialogControls } from "./dialog.controls";
import { inputControls } from "./input.controls";
import type { ControlsDef } from "./types";

/** Customize panels by name. Client-side, because a definition renders its preview. */
export const controlsIndex: Record<string, ControlsDef> = {
  button: buttonControls,
  dialog: dialogControls,
  input: inputControls,
};
