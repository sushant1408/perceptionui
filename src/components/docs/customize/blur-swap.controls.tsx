"use client";

import { BLUR_SWAP_DEFAULTS, BlurSwap } from "@/registry/perception/ui/blur-swap";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "BlurSwap" }];
const controls: Control[] = [
  { kind: "slider", prop: "interval", label: "Change every", min: 800, max: 6000, step: 100, default: BLUR_SWAP_DEFAULTS.interval, code },
  { kind: "slider", prop: "duration", label: "Duration", min: 100, max: 1500, step: 10, default: BLUR_SWAP_DEFAULTS.duration, code },
  { kind: "slider", prop: "bounce", label: "Bounce", min: 0, max: 0.7, step: 0.05, default: BLUR_SWAP_DEFAULTS.bounce, code },
  { kind: "slider", prop: "blur", label: "Blur", min: 0, max: 20, step: 1, default: BLUR_SWAP_DEFAULTS.blur, code },
  { kind: "select", prop: "width", label: "Width", options: ["fit", "widest"], default: BLUR_SWAP_DEFAULTS.width, code },
];

const words = ["boring.", "ordinary.", "forgettable.", "safe."];

/** The demo with the panel's settings. At defaults it renders exactly `blur-swap-demo.tsx`. */
export const blurSwapControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <h2 className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
        Components that refuse to be <BlurSwap key={JSON.stringify(values)} words={words} {...changed} />
      </h2>
    );
  },
};
