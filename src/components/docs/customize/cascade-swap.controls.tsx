"use client";

import { CASCADE_SWAP_DEFAULTS, CascadeSwap } from "@/registry/perception/ui/cascade-swap";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "CascadeSwap" }];
const controls: Control[] = [
  { kind: "slider", prop: "interval", label: "Change every", min: 800, max: 6000, step: 100, default: CASCADE_SWAP_DEFAULTS.interval, code },
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 1500, step: 10, default: CASCADE_SWAP_DEFAULTS.duration, code },
  { kind: "slider", prop: "stagger", label: "Stagger", min: 0, max: 120, step: 1, default: CASCADE_SWAP_DEFAULTS.stagger, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: CASCADE_SWAP_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `cascade-swap-demo.tsx`. */
export const cascadeSwapControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <h2 className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
        Components that refuse to be <CascadeSwap words={["boring.", "ordinary.", "forgettable.", "safe."]} {...changed} />
      </h2>
    );
  },
};
