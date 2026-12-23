"use client";

import { CUBES_BACKGROUND_DEFAULTS, CubesBackground } from "@/registry/perception/ui/cubes-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "CubesBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: CUBES_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: CUBES_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: CUBES_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "cellSize", label: "Cell size", min: 14, max: 140, step: 2, default: CUBES_BACKGROUND_DEFAULTS.cellSize, code },
  { kind: "slider", prop: "height", label: "Height", min: 0, max: 6, step: 0.1, default: CUBES_BACKGROUND_DEFAULTS.height, code },
  { kind: "slider", prop: "swell", label: "Swell", min: 0.05, max: 2, step: 0.01, default: CUBES_BACKGROUND_DEFAULTS.swell, code },
  { kind: "slider", prop: "unevenness", label: "Unevenness", min: 0, max: 1, step: 0.05, default: CUBES_BACKGROUND_DEFAULTS.unevenness, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 0.8, step: 0.01, default: CUBES_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "contrast", label: "Contrast", min: 0, max: 1, step: 0.05, default: CUBES_BACKGROUND_DEFAULTS.contrast, code },
  { kind: "slider", prop: "edgeOpacity", label: "Edge opacity", min: 0, max: 1, step: 0.01, default: CUBES_BACKGROUND_DEFAULTS.edgeOpacity, code },
  { kind: "slider", prop: "accentShare", label: "Accent share", min: 0, max: 1, step: 0.05, default: CUBES_BACKGROUND_DEFAULTS.accentShare, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 500, step: 10, default: CUBES_BACKGROUND_DEFAULTS.pointerRadius, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `cubes-background-demo.tsx`. */
export const cubesBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <CubesBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
