"use client";

import { WINDOW_BACKGROUND_DEFAULTS, WindowBackground } from "@/registry/perception/ui/window-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "WindowBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "accentColor", label: "Accent color", default: WINDOW_BACKGROUND_DEFAULTS.accentColor, code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: WINDOW_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "columns", label: "Panes across", min: 1, max: 6, step: 1, default: WINDOW_BACKGROUND_DEFAULTS.columns, code },
  { kind: "slider", prop: "rows", label: "Panes down", min: 1, max: 8, step: 1, default: WINDOW_BACKGROUND_DEFAULTS.rows, code },
  { kind: "slider", prop: "angle", label: "Angle", min: -45, max: 45, step: 1, default: WINDOW_BACKGROUND_DEFAULTS.angle, code },
  { kind: "slider", prop: "blur", label: "Softness", min: 0, max: 30, step: 1, default: WINDOW_BACKGROUND_DEFAULTS.blur, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: WINDOW_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "originX", label: "Across", min: 0, max: 1, step: 0.01, default: WINDOW_BACKGROUND_DEFAULTS.originX, code },
  { kind: "toggle", prop: "flipX", label: "Mirror left to right", default: WINDOW_BACKGROUND_DEFAULTS.flipX, code },
  { kind: "toggle", prop: "flipY", label: "Upside down", default: WINDOW_BACKGROUND_DEFAULTS.flipY, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: WINDOW_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: WINDOW_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `window-background-demo.tsx`. */
export const windowBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean} place="left">
        <WindowBackground {...changed} />
      </StillStage>
    );
  },
};
