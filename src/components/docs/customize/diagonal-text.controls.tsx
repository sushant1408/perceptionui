"use client";

import { DIAGONAL_TEXT_DEFAULTS, DiagonalText } from "@/registry/perception/ui/diagonal-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "DiagonalText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 2000, step: 10, default: DIAGONAL_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "stagger", label: "Stagger", min: 0, max: 150, step: 1, default: DIAGONAL_TEXT_DEFAULTS.stagger, code },
  { kind: "select", prop: "from", label: "From", options: ["top-left", "center", "edges", "bottom-right"], default: DIAGONAL_TEXT_DEFAULTS.from, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: DIAGONAL_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `diagonal-text-demo.tsx`. */
export const diagonalTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <DiagonalText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </DiagonalText>
    );
  },
};
