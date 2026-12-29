"use client";

import { LOOPS_BACKGROUND_DEFAULTS, LoopsBackground } from "@/registry/perception/ui/loops-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "LoopsBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: LOOPS_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: LOOPS_BACKGROUND_DEFAULTS.accentColor, code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: LOOPS_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "cellSize", label: "Cell size", min: 12, max: 96, step: 1, default: LOOPS_BACKGROUND_DEFAULTS.cellSize, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.02, max: 0.5, step: 0.01, default: LOOPS_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: LOOPS_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "accents", label: "Loops picked out", min: 0, max: 1, step: 0.05, default: LOOPS_BACKGROUND_DEFAULTS.accents, code },
  { kind: "slider", prop: "seed", label: "Seed", min: 1, max: 40, step: 1, default: LOOPS_BACKGROUND_DEFAULTS.seed, code },
  { kind: "slider", prop: "originX", label: "Across", min: 0, max: 1, step: 0.01, default: LOOPS_BACKGROUND_DEFAULTS.originX, code },
  { kind: "slider", prop: "originY", label: "Down", min: 0, max: 1, step: 0.01, default: LOOPS_BACKGROUND_DEFAULTS.originY, code },
  { kind: "slider", prop: "clearing", label: "Clearing", min: 0, max: 1, step: 0.01, default: LOOPS_BACKGROUND_DEFAULTS.clearing, code },
  { kind: "toggle", prop: "flipX", label: "Mirror left to right", default: LOOPS_BACKGROUND_DEFAULTS.flipX, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: LOOPS_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: LOOPS_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `loops-background-demo.tsx`. */
export const loopsBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean}>
        <LoopsBackground {...changed} />
      </StillStage>
    );
  },
};
