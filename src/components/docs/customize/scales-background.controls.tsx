"use client";

import { SCALES_BACKGROUND_DEFAULTS, ScalesBackground } from "@/registry/perception/ui/scales-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "ScalesBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "accentColor", label: "Accent color", default: SCALES_BACKGROUND_DEFAULTS.accentColor, code },
  { kind: "color", prop: "secondaryColor", label: "Secondary color", default: SCALES_BACKGROUND_DEFAULTS.secondaryColor, code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: SCALES_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "scaleSize", label: "Scale size", min: 24, max: 200, step: 2, default: SCALES_BACKGROUND_DEFAULTS.scaleSize, code },
  { kind: "slider", prop: "rings", label: "Rings", min: 1, max: 8, step: 1, default: SCALES_BACKGROUND_DEFAULTS.rings, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.05, max: 0.95, step: 0.01, default: SCALES_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: SCALES_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "height", label: "Height", min: 0.2, max: 1.5, step: 0.01, default: SCALES_BACKGROUND_DEFAULTS.height, code },
  { kind: "toggle", prop: "flipY", label: "Upside down", default: SCALES_BACKGROUND_DEFAULTS.flipY, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: SCALES_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: SCALES_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `scales-background-demo.tsx`. */
export const scalesBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean} place="top">
        <ScalesBackground {...changed} />
      </StillStage>
    );
  },
};
