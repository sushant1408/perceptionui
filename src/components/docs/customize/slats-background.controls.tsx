"use client";

import { SLATS_BACKGROUND_DEFAULTS, SlatsBackground } from "@/registry/perception/ui/slats-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "SlatsBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "accentColor", label: "Accent color", default: SLATS_BACKGROUND_DEFAULTS.accentColor, code },
  { kind: "color", prop: "middleColor", label: "Middle color", default: SLATS_BACKGROUND_DEFAULTS.middleColor, code },
  { kind: "color", prop: "topColor", label: "Top color", default: SLATS_BACKGROUND_DEFAULTS.topColor, code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: SLATS_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "slats", label: "Slats", min: 2, max: 60, step: 1, default: SLATS_BACKGROUND_DEFAULTS.slats, code },
  { kind: "slider", prop: "originX", label: "Across", min: 0, max: 1, step: 0.01, default: SLATS_BACKGROUND_DEFAULTS.originX, code },
  { kind: "slider", prop: "base", label: "Lowest slat", min: 0, max: 1, step: 0.01, default: SLATS_BACKGROUND_DEFAULTS.base, code },
  { kind: "slider", prop: "rise", label: "Rise at the sides", min: 0, max: 1.2, step: 0.01, default: SLATS_BACKGROUND_DEFAULTS.rise, code },
  { kind: "slider", prop: "edge", label: "Edge shading", min: 0, max: 1, step: 0.05, default: SLATS_BACKGROUND_DEFAULTS.edge, code },
  { kind: "toggle", prop: "flipY", label: "Upside down", default: SLATS_BACKGROUND_DEFAULTS.flipY, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: SLATS_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: SLATS_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `slats-background-demo.tsx`. */
export const slatsBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean} place="top">
        <SlatsBackground {...changed} />
      </StillStage>
    );
  },
};
