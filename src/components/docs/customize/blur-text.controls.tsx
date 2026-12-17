"use client";

import { BLUR_TEXT_DEFAULTS, BlurText } from "@/registry/perception/ui/blur-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "BlurText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 2000, step: 10, default: BLUR_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "stagger", label: "Stagger", min: 0, max: 300, step: 1, default: BLUR_TEXT_DEFAULTS.stagger, code },
  { kind: "slider", prop: "blur", label: "Blur", min: 0, max: 24, step: 1, default: BLUR_TEXT_DEFAULTS.blur, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `blur-text-demo.tsx`. */
export const blurTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <BlurText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </BlurText>
    );
  },
};
