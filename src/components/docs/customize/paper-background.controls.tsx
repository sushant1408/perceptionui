"use client";

import { PAPER_BACKGROUND_DEFAULTS, PaperBackground } from "@/registry/perception/ui/paper-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "PaperBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: PAPER_BACKGROUND_DEFAULTS.color, code },
  { kind: "slider", prop: "lightAngle", label: "Light angle", min: 0, max: 360, step: 5, default: PAPER_BACKGROUND_DEFAULTS.lightAngle, code },
  { kind: "slider", prop: "relief", label: "Relief", min: 0, max: 1, step: 0.05, default: PAPER_BACKGROUND_DEFAULTS.relief, code },
  { kind: "slider", prop: "tooth", label: "Tooth", min: 0, max: 1, step: 0.05, default: PAPER_BACKGROUND_DEFAULTS.tooth, code },
  { kind: "slider", prop: "creaseSize", label: "Crease size", min: 400, max: 2400, step: 50, default: PAPER_BACKGROUND_DEFAULTS.creaseSize, code },
  { kind: "toggle", prop: "flipX", label: "Mirror left to right", default: PAPER_BACKGROUND_DEFAULTS.flipX, code },
  { kind: "toggle", prop: "flipY", label: "Upside down", default: PAPER_BACKGROUND_DEFAULTS.flipY, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: PAPER_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: PAPER_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `paper-background-demo.tsx`. */
export const paperBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean}>
        <PaperBackground {...changed} />
      </StillStage>
    );
  },
};
