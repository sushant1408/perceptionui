"use client";

import { BEAMS_BACKGROUND_DEFAULTS, BeamsBackground } from "@/registry/perception/ui/beams-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "BeamsBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: BEAMS_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: BEAMS_BACKGROUND_DEFAULTS.speed, code },
  { kind: "slider", prop: "cellSize", label: "Cell size", min: 24, max: 120, step: 4, default: BEAMS_BACKGROUND_DEFAULTS.cellSize, code },
  { kind: "slider", prop: "beamsPerSecond", label: "Beams per second", min: 0.1, max: 5, step: 0.1, default: BEAMS_BACKGROUND_DEFAULTS.beamsPerSecond, code },
  { kind: "slider", prop: "tail", label: "Tail", min: 20, max: 400, step: 10, default: BEAMS_BACKGROUND_DEFAULTS.tail, code },
  { kind: "slider", prop: "gridOpacity", label: "Grid opacity", min: 0, max: 0.4, step: 0.01, default: BEAMS_BACKGROUND_DEFAULTS.gridOpacity, code },
  { kind: "slider", prop: "gridLineWidth", label: "Grid line width", min: 0.5, max: 3, step: 0.25, default: BEAMS_BACKGROUND_DEFAULTS.gridLineWidth, code },
  { kind: "slider", prop: "beamWidth", label: "Beam width", min: 0.5, max: 4, step: 0.25, default: BEAMS_BACKGROUND_DEFAULTS.beamWidth, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `beams-background-demo.tsx`. */
export const beamsBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <BeamsBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
