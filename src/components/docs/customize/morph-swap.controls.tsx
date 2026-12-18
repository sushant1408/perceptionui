"use client";

import { MORPH_SWAP_DEFAULTS, MorphSwap } from "@/registry/perception/ui/morph-swap";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "MorphSwap" }];
const controls: Control[] = [
  { kind: "slider", prop: "interval", label: "Change every", min: 800, max: 6000, step: 100, default: MORPH_SWAP_DEFAULTS.interval, code },
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 2000, step: 10, default: MORPH_SWAP_DEFAULTS.duration, code },
  { kind: "slider", prop: "blur", label: "Melt", min: 2, max: 16, step: 1, default: MORPH_SWAP_DEFAULTS.blur, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `morph-swap-demo.tsx`. */
export const morphSwapControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <h2 className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
        Components that refuse to be <MorphSwap words={["boring.", "ordinary.", "forgettable.", "safe."]} {...changed} />
      </h2>
    );
  },
};
