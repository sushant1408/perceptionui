"use client";

import { BLUEPRINT_BACKGROUND_DEFAULTS, BlueprintBackground } from "@/registry/perception/ui/blueprint-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "BlueprintBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: BLUEPRINT_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: BLUEPRINT_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "cellSize", label: "Cell size", min: 8, max: 80, step: 1, default: BLUEPRINT_BACKGROUND_DEFAULTS.cellSize, code },
  { kind: "slider", prop: "angle", label: "Angle", min: -180, max: 180, step: 1, default: BLUEPRINT_BACKGROUND_DEFAULTS.angle, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: BLUEPRINT_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "majorOpacity", label: "Heavy line opacity", min: 0, max: 1, step: 0.01, default: BLUEPRINT_BACKGROUND_DEFAULTS.majorOpacity, code },
  { kind: "slider", prop: "markSize", label: "Mark size", min: 0, max: 12, step: 1, default: BLUEPRINT_BACKGROUND_DEFAULTS.markSize, code },
  { kind: "slider", prop: "originX", label: "Across", min: 0, max: 1, step: 0.01, default: BLUEPRINT_BACKGROUND_DEFAULTS.originX, code },
  { kind: "slider", prop: "originY", label: "Down", min: 0, max: 1, step: 0.01, default: BLUEPRINT_BACKGROUND_DEFAULTS.originY, code },
  { kind: "slider", prop: "reach", label: "Reach", min: 0.4, max: 2, step: 0.05, default: BLUEPRINT_BACKGROUND_DEFAULTS.reach, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: BLUEPRINT_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: BLUEPRINT_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `blueprint-background-demo.tsx`. */
export const blueprintBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean}>
        <BlueprintBackground accentColor={values.accentColor as string} {...changed} />
      </StillStage>
    );
  },
};
