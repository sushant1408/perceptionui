import type { ReactNode } from "react";

/** One control in a Customize panel. `component` names the part whose opening tag carries `prop`. */
export type Control =
  | { kind: "segmented"; component: string; prop: string; label: string; options: readonly string[]; default: string }
  | {
      kind: "toggle";
      component: string;
      prop: string;
      label: string;
      default: boolean;
      /** Printed as this prop when the toggle is off, e.g. "Close on outside click" → `disablePointerDismissal`. */
      invert?: string;
    };

export type ControlValues = Record<string, string | boolean>;

export type ControlsDef = {
  /** The parts whose opening tags the snippet prints, outermost first. */
  components: readonly string[];
  controls: readonly Control[];
  render: (values: ControlValues) => ReactNode;
};
