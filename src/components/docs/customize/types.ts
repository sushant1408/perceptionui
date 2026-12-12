import type { ReactNode } from "react";

/** One control in a Customize panel: a select for a prop with named options, a switch for a boolean. */
export type Control =
  | { kind: "select"; prop: string; label: string; options: readonly string[]; default: string }
  | { kind: "toggle"; prop: string; label: string; default: boolean };

export type ControlValues = Record<string, string | boolean>;

export type ControlsDef = {
  controls: readonly Control[];
  render: (values: ControlValues) => ReactNode;
};
