"use client";

import { DAWN_BACKGROUND_DEFAULTS, DawnBackground } from "@/registry/perception/ui/dawn-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "DawnBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "horizonColor", label: "Horizon color", default: DAWN_BACKGROUND_DEFAULTS.horizonColor, code },
  { kind: "color", prop: "lowColor", label: "Low color", default: DAWN_BACKGROUND_DEFAULTS.lowColor, code },
  { kind: "color", prop: "middleColor", label: "Middle color", default: DAWN_BACKGROUND_DEFAULTS.middleColor, code },
  { kind: "color", prop: "highColor", label: "High color", default: DAWN_BACKGROUND_DEFAULTS.highColor, code },
  { kind: "color", prop: "topColor", label: "Top color", default: DAWN_BACKGROUND_DEFAULTS.topColor, code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: DAWN_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "height", label: "Height", min: 0.3, max: 1.4, step: 0.01, default: DAWN_BACKGROUND_DEFAULTS.height, code },
  { kind: "slider", prop: "angle", label: "Angle", min: -180, max: 180, step: 1, default: DAWN_BACKGROUND_DEFAULTS.angle, code },
  { kind: "toggle", prop: "flipY", label: "Upside down", default: DAWN_BACKGROUND_DEFAULTS.flipY, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: DAWN_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: DAWN_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `dawn-background-demo.tsx`. */
export const dawnBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean} place="top">
        <DawnBackground {...changed} />
      </StillStage>
    );
  },
};
