"use client";

import { GRADIENT_BACKGROUND_DEFAULTS, GradientBackground } from "@/registry/perception/ui/gradient-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "GradientBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "backgroundColor", label: "Background color", default: GRADIENT_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "softness", label: "Softness", min: 0.1, max: 1, step: 0.05, default: GRADIENT_BACKGROUND_DEFAULTS.softness, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: GRADIENT_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: GRADIENT_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `gradient-background-demo.tsx`. The pools are placed in the generator. */
export const gradientBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean} place="left">
        <GradientBackground {...changed} />
      </StillStage>
    );
  },
};
