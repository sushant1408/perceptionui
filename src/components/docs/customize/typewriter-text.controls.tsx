"use client";

import { TYPEWRITER_TEXT_DEFAULTS, TypewriterText } from "@/registry/perception/ui/typewriter-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "TypewriterText" }];
const controls: Control[] = [
  { kind: "select", prop: "caret", label: "Caret", options: ["bar", "block", "none"], default: TYPEWRITER_TEXT_DEFAULTS.caret, code },
  { kind: "slider", prop: "speed", label: "Letters per second", min: 4, max: 80, step: 1, default: TYPEWRITER_TEXT_DEFAULTS.speed, code },
  { kind: "slider", prop: "variance", label: "Human variance", min: 0, max: 1, step: 0.05, default: TYPEWRITER_TEXT_DEFAULTS.variance, code },
  { kind: "slider", prop: "punctuationPause", label: "Punctuation pause", min: 1, max: 8, step: 0.5, default: TYPEWRITER_TEXT_DEFAULTS.punctuationPause, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `typewriter-text-demo.tsx`. */
export const typewriterTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <TypewriterText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </TypewriterText>
    );
  },
};
