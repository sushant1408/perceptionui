"use client";

import { PIXELS_BACKGROUND_DEFAULTS, PixelsBackground } from "@/registry/perception/ui/pixels-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "PixelsBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: PIXELS_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: PIXELS_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: PIXELS_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "cellSize", label: "Cell size", min: 6, max: 48, step: 1, default: PIXELS_BACKGROUND_DEFAULTS.cellSize, code },
  { kind: "slider", prop: "gap", label: "Gap", min: 0, max: 16, step: 1, default: PIXELS_BACKGROUND_DEFAULTS.gap, code },
  { kind: "slider", prop: "cornerRadius", label: "Corner radius", min: 0, max: 24, step: 1, default: PIXELS_BACKGROUND_DEFAULTS.cornerRadius, code },
  { kind: "slider", prop: "density", label: "Density", min: 0, max: 1, step: 0.01, default: PIXELS_BACKGROUND_DEFAULTS.density, code },
  { kind: "slider", prop: "scale", label: "Scale", min: 0.3, max: 6, step: 0.1, default: PIXELS_BACKGROUND_DEFAULTS.scale, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.02, max: 0.6, step: 0.01, default: PIXELS_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "accentShare", label: "Accent share", min: 0, max: 0.2, step: 0.005, default: PIXELS_BACKGROUND_DEFAULTS.accentShare, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 400, step: 10, default: PIXELS_BACKGROUND_DEFAULTS.pointerRadius, code },
  { kind: "slider", prop: "glow", label: "Glow", min: 0, max: 1, step: 0.05, default: PIXELS_BACKGROUND_DEFAULTS.glow, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `pixels-background-demo.tsx`. */
export const pixelsBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <PixelsBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
