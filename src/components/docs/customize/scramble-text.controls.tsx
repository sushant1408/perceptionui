"use client";

import { SCRAMBLE_TEXT_DEFAULTS, ScrambleText } from "@/registry/perception/ui/scramble-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "ScrambleText" }];
const controls: Control[] = [
  { kind: "select", prop: "glyphs", label: "Glyphs", options: ["symbols", "letters", "binary"], default: SCRAMBLE_TEXT_DEFAULTS.glyphs, code },
  { kind: "slider", prop: "scrambleTime", label: "Scramble time", min: 100, max: 2000, step: 20, default: SCRAMBLE_TEXT_DEFAULTS.scrambleTime, code },
  { kind: "slider", prop: "stagger", label: "Stagger", min: 0, max: 150, step: 1, default: SCRAMBLE_TEXT_DEFAULTS.stagger, code },
  { kind: "slider", prop: "flicker", label: "Flicker every", min: 20, max: 200, step: 5, default: SCRAMBLE_TEXT_DEFAULTS.flicker, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `scramble-text-demo.tsx`. */
export const scrambleTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <ScrambleText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center font-mono text-2xl font-semibold tracking-[-0.03em] text-balance sm:text-3xl" {...changed}>
        Components that refuse to be boring.
      </ScrambleText>
    );
  },
};
