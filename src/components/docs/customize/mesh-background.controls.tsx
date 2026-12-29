"use client";

import { MESH_BACKGROUND_DEFAULTS, MeshBackground } from "@/registry/perception/ui/mesh-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "MeshBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "topColor", label: "Top color", default: MESH_BACKGROUND_DEFAULTS.topColor, code },
  { kind: "color", prop: "sideColor", label: "Side color", default: MESH_BACKGROUND_DEFAULTS.sideColor, code },
  { kind: "color", prop: "bottomColor", label: "Bottom color", default: MESH_BACKGROUND_DEFAULTS.bottomColor, code },
  { kind: "color", prop: "glowColor", label: "Glow color", default: MESH_BACKGROUND_DEFAULTS.glowColor, code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: MESH_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "spread", label: "Spread", min: 0.5, max: 1.6, step: 0.05, default: MESH_BACKGROUND_DEFAULTS.spread, code },
  { kind: "slider", prop: "strength", label: "Strength", min: 0, max: 1, step: 0.05, default: MESH_BACKGROUND_DEFAULTS.strength, code },
  { kind: "toggle", prop: "flipX", label: "Mirror left to right", default: MESH_BACKGROUND_DEFAULTS.flipX, code },
  { kind: "toggle", prop: "flipY", label: "Upside down", default: MESH_BACKGROUND_DEFAULTS.flipY, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: MESH_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: MESH_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `mesh-background-demo.tsx`. */
export const meshBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean} place="left">
        <MeshBackground {...changed} />
      </StillStage>
    );
  },
};
