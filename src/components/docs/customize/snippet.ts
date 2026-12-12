import type { Control, ControlValues, ControlsDef } from "./types";

export function defaults(def: ControlsDef): ControlValues {
  return Object.fromEntries(def.controls.map((control) => [control.prop, control.default]));
}

function attribute(control: Control, value: string | boolean): string | null {
  if (value === control.default) return null;
  if (control.kind === "segmented") return `${control.prop}="${value}"`;
  if (control.invert) return control.invert;
  return value ? control.prop : `${control.prop}={false}`;
}

/** The opening tag of each controlled part, carrying only the props that differ from their defaults. */
export function snippet(def: ControlsDef, values: ControlValues): string {
  return def.components
    .map((component) => {
      const props = def.controls
        .filter((control) => control.component === component)
        .map((control) => attribute(control, values[control.prop] ?? control.default))
        .filter(Boolean);
      // Props go one per line, as Prettier prints JSX, so a narrow panel never breaks one in two.
      return props.length ? `<${component}\n${props.map((prop) => `  ${prop}`).join("\n")}\n>` : `<${component}>`;
    })
    .join("\n");
}
