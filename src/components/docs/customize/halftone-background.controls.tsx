"use client";

import { HALFTONE_BACKGROUND_DEFAULTS, HalftoneBackground } from "@/registry/perception/ui/halftone-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "HalftoneBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: HALFTONE_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: HALFTONE_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: HALFTONE_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "cellSize", label: "Cell size", min: 6, max: 40, step: 1, default: HALFTONE_BACKGROUND_DEFAULTS.cellSize, code },
  { kind: "slider", prop: "maxDotSize", label: "Max dot size", min: 0.2, max: 0.9, step: 0.01, default: HALFTONE_BACKGROUND_DEFAULTS.maxDotSize, code },
  { kind: "slider", prop: "threshold", label: "Threshold", min: 0, max: 0.8, step: 0.01, default: HALFTONE_BACKGROUND_DEFAULTS.threshold, code },
  { kind: "slider", prop: "scale", label: "Scale", min: 0.3, max: 5, step: 0.1, default: HALFTONE_BACKGROUND_DEFAULTS.scale, code },
  { kind: "slider", prop: "contrast", label: "Contrast", min: 0.5, max: 4, step: 0.1, default: HALFTONE_BACKGROUND_DEFAULTS.contrast, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.05, max: 1, step: 0.01, default: HALFTONE_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 400, step: 10, default: HALFTONE_BACKGROUND_DEFAULTS.pointerRadius, code },
  { kind: "slider", prop: "swell", label: "Swell", min: 0, max: 0.6, step: 0.01, default: HALFTONE_BACKGROUND_DEFAULTS.swell, code },
  { kind: "slider", prop: "glow", label: "Glow", min: 0, max: 1, step: 0.05, default: HALFTONE_BACKGROUND_DEFAULTS.glow, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `halftone-background-demo.tsx`. */
export const halftoneBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <HalftoneBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
