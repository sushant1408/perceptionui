"use client";

import { GELS_BACKGROUND_DEFAULTS, GelsBackground } from "@/registry/perception/ui/gels-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "GelsBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "firstColor", label: "First color", default: GELS_BACKGROUND_DEFAULTS.firstColor, code },
  { kind: "color", prop: "middleColor", label: "Middle color", default: GELS_BACKGROUND_DEFAULTS.middleColor, code },
  { kind: "color", prop: "lastColor", label: "Last color", default: GELS_BACKGROUND_DEFAULTS.lastColor, code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: GELS_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "sheets", label: "Sheets", min: 2, max: 16, step: 1, default: GELS_BACKGROUND_DEFAULTS.sheets, code },
  { kind: "slider", prop: "angle", label: "Angle", min: -180, max: 180, step: 1, default: GELS_BACKGROUND_DEFAULTS.angle, code },
  { kind: "slider", prop: "spread", label: "Spread", min: 0, max: 360, step: 1, default: GELS_BACKGROUND_DEFAULTS.spread, code },
  { kind: "slider", prop: "sheetWidth", label: "Sheet width", min: 0.05, max: 0.8, step: 0.01, default: GELS_BACKGROUND_DEFAULTS.sheetWidth, code },
  { kind: "slider", prop: "sheetLength", label: "Sheet length", min: 0.3, max: 2, step: 0.05, default: GELS_BACKGROUND_DEFAULTS.sheetLength, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: GELS_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "originX", label: "Across", min: -0.2, max: 1.2, step: 0.01, default: GELS_BACKGROUND_DEFAULTS.originX, code },
  { kind: "slider", prop: "originY", label: "Down", min: -0.2, max: 1.2, step: 0.01, default: GELS_BACKGROUND_DEFAULTS.originY, code },
  { kind: "toggle", prop: "flipX", label: "Mirror left to right", default: GELS_BACKGROUND_DEFAULTS.flipX, code },
  { kind: "toggle", prop: "flipY", label: "Upside down", default: GELS_BACKGROUND_DEFAULTS.flipY, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: GELS_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: GELS_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `gels-background-demo.tsx`. */
export const gelsBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean} place="left">
        <GelsBackground {...changed} />
      </StillStage>
    );
  },
};
