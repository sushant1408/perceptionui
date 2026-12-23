"use client";

import { SILK_BACKGROUND_DEFAULTS, SilkBackground } from "@/registry/perception/ui/silk-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "SilkBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: SILK_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: SILK_BACKGROUND_DEFAULTS.speed, code },
  { kind: "slider", prop: "scale", label: "Scale", min: 0.4, max: 5, step: 0.1, default: SILK_BACKGROUND_DEFAULTS.scale, code },
  { kind: "slider", prop: "folds", label: "Folds", min: 0.5, max: 16, step: 0.1, default: SILK_BACKGROUND_DEFAULTS.folds, code },
  { kind: "slider", prop: "warp", label: "Warp", min: 0, max: 3, step: 0.05, default: SILK_BACKGROUND_DEFAULTS.warp, code },
  { kind: "slider", prop: "depth", label: "Depth", min: 0, max: 4, step: 0.05, default: SILK_BACKGROUND_DEFAULTS.depth, code },
  { kind: "slider", prop: "angle", label: "Angle", min: -90, max: 90, step: 1, default: SILK_BACKGROUND_DEFAULTS.angle, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 0.8, step: 0.01, default: SILK_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "highlight", label: "Highlight", min: 0, max: 1, step: 0.01, default: SILK_BACKGROUND_DEFAULTS.highlight, code },
  { kind: "slider", prop: "gloss", label: "Gloss", min: 0, max: 1, step: 0.05, default: SILK_BACKGROUND_DEFAULTS.gloss, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `silk-background-demo.tsx`. */
export const silkBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <SilkBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
