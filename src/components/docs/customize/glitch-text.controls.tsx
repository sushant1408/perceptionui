"use client";

import { GLITCH_TEXT_DEFAULTS, GlitchText } from "@/registry/perception/ui/glitch-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "GlitchText" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: GLITCH_TEXT_DEFAULTS.color, code },
  { kind: "color", prop: "secondaryColor", label: "Secondary color", default: GLITCH_TEXT_DEFAULTS.secondaryColor, code },
  { kind: "slider", prop: "every", label: "Burst every", min: 2000, max: 8000, step: 100, default: GLITCH_TEXT_DEFAULTS.every, code },
  { kind: "slider", prop: "offset", label: "Offset", min: 1, max: 12, step: 1, default: GLITCH_TEXT_DEFAULTS.offset, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `glitch-text-demo.tsx`. */
export const glitchTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <GlitchText as="h2" className="text-center text-3xl font-semibold tracking-[-0.03em] sm:text-4xl" {...changed}>
        Refuse to be boring.
      </GlitchText>
    );
  },
};
