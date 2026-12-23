"use client";

import { WAVES_BACKGROUND_DEFAULTS, WavesBackground } from "@/registry/perception/ui/waves-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "WavesBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: WAVES_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: WAVES_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: WAVES_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "lines", label: "Lines", min: 6, max: 80, step: 1, default: WAVES_BACKGROUND_DEFAULTS.lines, code },
  { kind: "slider", prop: "amplitude", label: "Amplitude", min: 0, max: 80, step: 2, default: WAVES_BACKGROUND_DEFAULTS.amplitude, code },
  { kind: "slider", prop: "waves", label: "Waves", min: 0.2, max: 6, step: 0.1, default: WAVES_BACKGROUND_DEFAULTS.waves, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.5, max: 3, step: 0.25, default: WAVES_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.03, max: 0.6, step: 0.01, default: WAVES_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "accentEvery", label: "Accent every", min: 0, max: 20, step: 1, default: WAVES_BACKGROUND_DEFAULTS.accentEvery, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 400, step: 10, default: WAVES_BACKGROUND_DEFAULTS.pointerRadius, code },
  { kind: "slider", prop: "part", label: "Part", min: 0, max: 120, step: 2, default: WAVES_BACKGROUND_DEFAULTS.part, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `waves-background-demo.tsx`. */
export const wavesBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <WavesBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
