import type { Control, ControlValues, ControlsDef } from "./types";

/** Every control at its default value: the state the panel opens in and resets to. */
export function defaults(def: ControlsDef): ControlValues {
  return Object.fromEntries(def.controls.map((control) => [control.prop, control.default]));
}

/** Whether the panel shows this control for these choices. */
export const isShown = (control: Control, values: ControlValues) => !control.when || control.when(values);
