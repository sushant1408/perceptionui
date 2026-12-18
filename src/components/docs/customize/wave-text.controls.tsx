"use client";

import { WAVE_TEXT_DEFAULTS, WaveText } from "@/registry/perception/ui/wave-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "WaveText" }];
const controls: Control[] = [
  { kind: "slider", prop: "amplitude", label: "Height", min: 1, max: 24, step: 1, default: WAVE_TEXT_DEFAULTS.amplitude, code },
  { kind: "slider", prop: "period", label: "Period", min: 300, max: 4000, step: 50, default: WAVE_TEXT_DEFAULTS.period, code },
  { kind: "slider", prop: "phase", label: "Phase step", min: 10, max: 200, step: 5, default: WAVE_TEXT_DEFAULTS.phase, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `wave-text-demo.tsx`. */
export const waveTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <WaveText as="h2" className="text-center text-3xl font-semibold tracking-[-0.03em] sm:text-4xl" {...changed}>
        Refuse to be boring.
      </WaveText>
    );
  },
};
