"use client";

import { LIQUID_BACKGROUND_DEFAULTS, LiquidBackground } from "@/registry/perception/ui/liquid-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "LiquidBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: LIQUID_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: LIQUID_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: LIQUID_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "drops", label: "Drops", min: 1, max: 14, step: 1, default: LIQUID_BACKGROUND_DEFAULTS.drops, code },
  { kind: "slider", prop: "dropSize", label: "Drop size", min: 0.02, max: 0.6, step: 0.01, default: LIQUID_BACKGROUND_DEFAULTS.dropSize, code },
  { kind: "slider", prop: "blend", label: "Blend", min: 0.01, max: 0.6, step: 0.01, default: LIQUID_BACKGROUND_DEFAULTS.blend, code },
  { kind: "slider", prop: "roam", label: "Roam", min: 0, max: 1.2, step: 0.05, default: LIQUID_BACKGROUND_DEFAULTS.roam, code },
  { kind: "slider", prop: "rimWidth", label: "Rim width", min: 0, max: 6, step: 0.25, default: LIQUID_BACKGROUND_DEFAULTS.rimWidth, code },
  { kind: "slider", prop: "thickness", label: "Thickness", min: 0.01, max: 0.5, step: 0.01, default: LIQUID_BACKGROUND_DEFAULTS.thickness, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: LIQUID_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "highlight", label: "Highlight", min: 0, max: 1, step: 0.05, default: LIQUID_BACKGROUND_DEFAULTS.highlight, code },
  { kind: "slider", prop: "pointerSize", label: "Pointer size", min: 0, max: 240, step: 5, default: LIQUID_BACKGROUND_DEFAULTS.pointerSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `liquid-background-demo.tsx`. */
export const liquidBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <LiquidBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
