import type { ReactNode } from "react";

/**
 * One control in a Customize panel: a select for a prop with named options, a slider for a number,
 * a switch for a boolean, a color picker for a color.
 */
export type Control = (
  | { kind: "select"; prop: string; label: string; options: readonly string[]; default: string }
  | { kind: "slider"; prop: string; label: string; min: number; max: number; step?: number; default: number }
  | { kind: "toggle"; prop: string; label: string; default: boolean }
  | { kind: "color"; prop: string; label: string; default: string }
) & {
  /** How a choice other than the default is written into the example's code on the Code tab. */
  code?: readonly CodeEdit[] | CodeRewrite;
  /** Shows the control only when this holds, for a setting that belongs to one choice of another. A hidden control is ignored. */
  when?: (values: ControlValues) => boolean;
};

export type ControlValue = string | number | boolean;

/**
 * A prop's value as written in JSX: a string becomes `prop="value"`, a number `prop={1}`, `true` a
 * bare `prop`, `false` `prop={false}`, an expression `prop={expr}`. `null` removes the prop.
 */
export type AttrValue = string | number | boolean | { expr: string } | null;

/** Sets one prop on every element with this tag (or only the first), to the choice or `value(choice)`. */
export type CodeEdit = {
  tag: string | readonly string[];
  /** The prop to set, when it isn't the control's own. */
  prop?: string;
  value?: (choice: ControlValue) => AttrValue;
  first?: boolean;
};

/** Rewrites the code itself, for a choice that changes more than a prop. */
export type CodeRewrite = (source: string, choice: ControlValue) => string;
export type ControlValues = Record<string, ControlValue>;

export type ControlsDef = {
  controls: readonly Control[];
  /**
   * Where the panel sits. Beside the preview by default; `"below"` puts it under a full-width
   * preview with its controls in two columns, for wide demos with many settings.
   */
  layout?: "side" | "below";
  render: (values: ControlValues) => ReactNode;
};
