"use client";

import { TILES_BACKGROUND_DEFAULTS, TilesBackground } from "@/registry/perception/ui/tiles-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "TilesBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: TILES_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: TILES_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: TILES_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "cellSize", label: "Cell size", min: 14, max: 120, step: 1, default: TILES_BACKGROUND_DEFAULTS.cellSize, code },
  { kind: "slider", prop: "gap", label: "Gap", min: 0, max: 24, step: 0.5, default: TILES_BACKGROUND_DEFAULTS.gap, code },
  { kind: "slider", prop: "radius", label: "Radius", min: 10, max: 320, step: 2, default: TILES_BACKGROUND_DEFAULTS.radius, code },
  { kind: "slider", prop: "hold", label: "Hold", min: 0, max: 5, step: 0.1, default: TILES_BACKGROUND_DEFAULTS.hold, code },
  { kind: "slider", prop: "stiffness", label: "Stiffness", min: 10, max: 400, step: 5, default: TILES_BACKGROUND_DEFAULTS.stiffness, code },
  { kind: "slider", prop: "restOpacity", label: "Rest opacity", min: 0, max: 0.4, step: 0.005, default: TILES_BACKGROUND_DEFAULTS.restOpacity, code },
  { kind: "slider", prop: "accentShare", label: "Accent share", min: 0, max: 1, step: 0.05, default: TILES_BACKGROUND_DEFAULTS.accentShare, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.05, max: 1, step: 0.01, default: TILES_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "wander", label: "Wander", min: 0, max: 3, step: 0.1, default: TILES_BACKGROUND_DEFAULTS.wander, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `tiles-background-demo.tsx`. */
export const tilesBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <TilesBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
