"use client";

import { TERRAZZO_BACKGROUND_DEFAULTS, TerrazzoBackground } from "@/registry/perception/ui/terrazzo-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "TerrazzoBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "accentColor", label: "Accent color", default: TERRAZZO_BACKGROUND_DEFAULTS.accentColor, code },
  { kind: "color", prop: "secondaryColor", label: "Secondary color", default: TERRAZZO_BACKGROUND_DEFAULTS.secondaryColor, code },
  { kind: "color", prop: "tertiaryColor", label: "Tertiary color", default: TERRAZZO_BACKGROUND_DEFAULTS.tertiaryColor, code },
  { kind: "color", prop: "color", label: "Color", default: TERRAZZO_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: TERRAZZO_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "scale", label: "Scale", min: 0.4, max: 3, step: 0.1, default: TERRAZZO_BACKGROUND_DEFAULTS.scale, code },
  { kind: "slider", prop: "chipSize", label: "Chip size", min: 0.1, max: 1, step: 0.05, default: TERRAZZO_BACKGROUND_DEFAULTS.chipSize, code },
  { kind: "slider", prop: "density", label: "Density", min: 0, max: 1, step: 0.05, default: TERRAZZO_BACKGROUND_DEFAULTS.density, code },
  { kind: "slider", prop: "seed", label: "Seed", min: 1, max: 40, step: 1, default: TERRAZZO_BACKGROUND_DEFAULTS.seed, code },
  { kind: "slider", prop: "originX", label: "Across", min: 0, max: 1, step: 0.01, default: TERRAZZO_BACKGROUND_DEFAULTS.originX, code },
  { kind: "slider", prop: "originY", label: "Down", min: 0, max: 1, step: 0.01, default: TERRAZZO_BACKGROUND_DEFAULTS.originY, code },
  { kind: "slider", prop: "clearing", label: "Clearing", min: 0, max: 1, step: 0.01, default: TERRAZZO_BACKGROUND_DEFAULTS.clearing, code },
  { kind: "toggle", prop: "flipX", label: "Mirror left to right", default: TERRAZZO_BACKGROUND_DEFAULTS.flipX, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: TERRAZZO_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: TERRAZZO_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `terrazzo-background-demo.tsx`. */
export const terrazzoBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean}>
        <TerrazzoBackground {...changed} />
      </StillStage>
    );
  },
};
