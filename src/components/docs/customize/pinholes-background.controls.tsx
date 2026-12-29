"use client";

import { PINHOLES_BACKGROUND_DEFAULTS, PinholesBackground } from "@/registry/perception/ui/pinholes-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "PinholesBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: PINHOLES_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: PINHOLES_BACKGROUND_DEFAULTS.accentColor, code },
  { kind: "color", prop: "secondaryColor", label: "Secondary color", default: PINHOLES_BACKGROUND_DEFAULTS.secondaryColor, code },
  { kind: "color", prop: "tertiaryColor", label: "Tertiary color", default: PINHOLES_BACKGROUND_DEFAULTS.tertiaryColor, code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: PINHOLES_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "gap", label: "Gap", min: 6, max: 40, step: 1, default: PINHOLES_BACKGROUND_DEFAULTS.gap, code },
  { kind: "slider", prop: "dotSize", label: "Dot size", min: 0.5, max: 6, step: 0.25, default: PINHOLES_BACKGROUND_DEFAULTS.dotSize, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: PINHOLES_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "originX", label: "Across", min: 0, max: 1, step: 0.01, default: PINHOLES_BACKGROUND_DEFAULTS.originX, code },
  { kind: "slider", prop: "originY", label: "Down", min: 0, max: 1, step: 0.01, default: PINHOLES_BACKGROUND_DEFAULTS.originY, code },
  { kind: "slider", prop: "clearing", label: "Clearing", min: 0, max: 1, step: 0.01, default: PINHOLES_BACKGROUND_DEFAULTS.clearing, code },
  { kind: "toggle", prop: "flipX", label: "Mirror left to right", default: PINHOLES_BACKGROUND_DEFAULTS.flipX, code },
  { kind: "toggle", prop: "flipY", label: "Upside down", default: PINHOLES_BACKGROUND_DEFAULTS.flipY, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: PINHOLES_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: PINHOLES_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `pinholes-background-demo.tsx`. */
export const pinholesBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean}>
        <PinholesBackground {...changed} />
      </StillStage>
    );
  },
};
