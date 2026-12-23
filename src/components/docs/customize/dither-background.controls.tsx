"use client";

import { DITHER_BACKGROUND_DEFAULTS, DitherBackground } from "@/registry/perception/ui/dither-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "DitherBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: DITHER_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: DITHER_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Answer the pointer", default: DITHER_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "pixelSize", label: "Pixel size", min: 1, max: 24, step: 0.5, default: DITHER_BACKGROUND_DEFAULTS.pixelSize, code },
  { kind: "slider", prop: "scale", label: "Scale", min: 0.3, max: 6, step: 0.1, default: DITHER_BACKGROUND_DEFAULTS.scale, code },
  { kind: "slider", prop: "tones", label: "Tones", min: 1, max: 8, step: 1, default: DITHER_BACKGROUND_DEFAULTS.tones, code },
  { kind: "slider", prop: "contrast", label: "Contrast", min: 0.3, max: 5, step: 0.1, default: DITHER_BACKGROUND_DEFAULTS.contrast, code },
  { kind: "slider", prop: "threshold", label: "Threshold", min: -0.4, max: 0.8, step: 0.02, default: DITHER_BACKGROUND_DEFAULTS.threshold, code },
  { kind: "slider", prop: "accentShare", label: "Accent share", min: 0, max: 1, step: 0.01, default: DITHER_BACKGROUND_DEFAULTS.accentShare, code },
  { kind: "slider", prop: "bias", label: "Bias", min: 0, max: 1, step: 0.05, default: DITHER_BACKGROUND_DEFAULTS.bias, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.02, max: 1, step: 0.01, default: DITHER_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 500, step: 10, default: DITHER_BACKGROUND_DEFAULTS.pointerRadius, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `dither-background-demo.tsx`. */
export const ditherBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <DitherBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
