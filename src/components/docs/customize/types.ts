import type { ReactNode } from "react";

/**
 * One control in a Customize panel: a select for a prop with named options, a slider for a number,
 * a switch for a boolean.
 */
export type Control =
  | { kind: "select"; prop: string; label: string; options: readonly string[]; default: string }
  | { kind: "slider"; prop: string; label: string; min: number; max: number; step?: number; default: number }
  | { kind: "toggle"; prop: string; label: string; default: boolean };

export type ControlValue = string | number | boolean;
export type ControlValues = Record<string, ControlValue>;

export type ControlsDef = {
  controls: readonly Control[];
  render: (values: ControlValues) => ReactNode;
};
