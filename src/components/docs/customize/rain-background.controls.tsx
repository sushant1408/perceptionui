"use client";

import { RAIN_BACKGROUND_DEFAULTS, RainBackground } from "@/registry/perception/ui/rain-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "RainBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: RAIN_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: RAIN_BACKGROUND_DEFAULTS.speed, code },
  { kind: "slider", prop: "dropsPerSecond", label: "Drops per second", min: 0.1, max: 8, step: 0.1, default: RAIN_BACKGROUND_DEFAULTS.dropsPerSecond, code },
  { kind: "slider", prop: "reach", label: "Reach", min: 40, max: 600, step: 10, default: RAIN_BACKGROUND_DEFAULTS.reach, code },
  { kind: "slider", prop: "rings", label: "Rings", min: 1, max: 8, step: 1, default: RAIN_BACKGROUND_DEFAULTS.rings, code },
  { kind: "slider", prop: "ringGap", label: "Ring gap", min: 6, max: 80, step: 1, default: RAIN_BACKGROUND_DEFAULTS.ringGap, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.5, max: 3, step: 0.25, default: RAIN_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.05, max: 1, step: 0.01, default: RAIN_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "accentShare", label: "Accent share", min: 0, max: 1, step: 0.05, default: RAIN_BACKGROUND_DEFAULTS.accentShare, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `rain-background-demo.tsx`. */
export const rainBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <RainBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
