"use client";

import { MARGINS_BACKGROUND_DEFAULTS, MarginsBackground } from "@/registry/perception/ui/margins-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "MarginsBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: MARGINS_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: MARGINS_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "column", label: "Column", min: 0.4, max: 1, step: 0.01, default: MARGINS_BACKGROUND_DEFAULTS.column, code },
  { kind: "slider", prop: "band", label: "Top and bottom", min: 0, max: 0.3, step: 0.01, default: MARGINS_BACKGROUND_DEFAULTS.band, code },
  { kind: "slider", prop: "lineGap", label: "Line gap", min: 4, max: 24, step: 1, default: MARGINS_BACKGROUND_DEFAULTS.lineGap, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: MARGINS_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "toggle", prop: "flipX", label: "Mirror left to right", default: MARGINS_BACKGROUND_DEFAULTS.flipX, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: MARGINS_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: MARGINS_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `margins-background-demo.tsx`. */
export const marginsBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean}>
        <MarginsBackground accentColor={values.accentColor as string} {...changed} />
      </StillStage>
    );
  },
};
