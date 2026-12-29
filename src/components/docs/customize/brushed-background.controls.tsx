"use client";

import { BRUSHED_BACKGROUND_DEFAULTS, BrushedBackground } from "@/registry/perception/ui/brushed-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "BrushedBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: BRUSHED_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "shineColor", label: "Shine color", default: BRUSHED_BACKGROUND_DEFAULTS.shineColor, code },
  { kind: "slider", prop: "shine", label: "Shine", min: 0, max: 1, step: 0.05, default: BRUSHED_BACKGROUND_DEFAULTS.shine, code },
  { kind: "slider", prop: "angle", label: "Angle", min: -80, max: 80, step: 1, default: BRUSHED_BACKGROUND_DEFAULTS.angle, code },
  { kind: "slider", prop: "originX", label: "Across", min: 0, max: 1, step: 0.01, default: BRUSHED_BACKGROUND_DEFAULTS.originX, code },
  { kind: "slider", prop: "brush", label: "Brush", min: 0, max: 1, step: 0.05, default: BRUSHED_BACKGROUND_DEFAULTS.brush, code },
  { kind: "slider", prop: "brushLength", label: "Mark length", min: 300, max: 2400, step: 50, default: BRUSHED_BACKGROUND_DEFAULTS.brushLength, code },
  { kind: "toggle", prop: "flipX", label: "Mirror left to right", default: BRUSHED_BACKGROUND_DEFAULTS.flipX, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: BRUSHED_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: BRUSHED_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `brushed-background-demo.tsx`. */
export const brushedBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean}>
        <BrushedBackground {...changed} />
      </StillStage>
    );
  },
};
