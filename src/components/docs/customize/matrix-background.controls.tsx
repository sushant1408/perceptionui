"use client";

import { MATRIX_BACKGROUND_DEFAULTS, MatrixBackground } from "@/registry/perception/ui/matrix-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "MatrixBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: MATRIX_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: MATRIX_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Answer the pointer", default: MATRIX_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "cellSize", label: "Cell size", min: 6, max: 60, step: 1, default: MATRIX_BACKGROUND_DEFAULTS.cellSize, code },
  { kind: "slider", prop: "dotSize", label: "Dot size", min: 0.1, max: 1, step: 0.02, default: MATRIX_BACKGROUND_DEFAULTS.dotSize, code },
  { kind: "slider", prop: "offOpacity", label: "Off opacity", min: 0, max: 0.5, step: 0.01, default: MATRIX_BACKGROUND_DEFAULTS.offOpacity, code },
  { kind: "slider", prop: "steps", label: "Steps", min: 1, max: 12, step: 1, default: MATRIX_BACKGROUND_DEFAULTS.steps, code },
  { kind: "slider", prop: "sceneDuration", label: "Scene duration", min: 3, max: 60, step: 1, default: MATRIX_BACKGROUND_DEFAULTS.sceneDuration, code },
  { kind: "slider", prop: "scale", label: "Scale", min: 0.3, max: 4, step: 0.05, default: MATRIX_BACKGROUND_DEFAULTS.scale, code },
  { kind: "slider", prop: "accentShare", label: "Accent share", min: 0, max: 1, step: 0.01, default: MATRIX_BACKGROUND_DEFAULTS.accentShare, code },
  { kind: "slider", prop: "halo", label: "Halo", min: 0, max: 1, step: 0.05, default: MATRIX_BACKGROUND_DEFAULTS.halo, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.02, max: 1, step: 0.01, default: MATRIX_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 500, step: 10, default: MATRIX_BACKGROUND_DEFAULTS.pointerRadius, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `matrix-background-demo.tsx`. */
export const matrixBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <MatrixBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
