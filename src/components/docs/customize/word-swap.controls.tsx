"use client";

import { WORD_SWAP_DEFAULTS, WordSwap } from "@/registry/perception/ui/word-swap";
import { effectControls } from "./effects";
import type { Control, ControlsDef } from "./types";

const { controls: perEffect, chosen } = effectControls({
  tag: "WordSwap",
  effects: ["slot", "cube", "blur"],
  defaults: { slot: {}, cube: { perspective: WORD_SWAP_DEFAULTS.perspective }, blur: { blur: WORD_SWAP_DEFAULTS.blur } },
  sliders: { cube: [["perspective", "Perspective", 200, 1600, 20]], blur: [["blur", "Blur", 0, 20, 1]] },
});

const shared: Control[] = [
  { kind: "slider", prop: "interval", label: "Change every", min: 800, max: 6000, step: 100, default: WORD_SWAP_DEFAULTS.interval, code: [{ tag: "WordSwap" }] },
  { kind: "slider", prop: "duration", label: "Duration", min: 100, max: 1500, step: 10, default: WORD_SWAP_DEFAULTS.duration, code: [{ tag: "WordSwap" }] },
  { kind: "slider", prop: "bounce", label: "Bounce", min: 0, max: 0.7, step: 0.05, default: WORD_SWAP_DEFAULTS.bounce, code: [{ tag: "WordSwap" }] },
  { kind: "select", prop: "width", label: "Width", options: ["fit", "widest"], default: WORD_SWAP_DEFAULTS.width, code: [{ tag: "WordSwap" }] },
];

const words = ["boring.", "ordinary.", "forgettable.", "safe."];

/** The demo with the panel's swap and settings. At defaults it renders exactly `word-swap-demo.tsx`. */
export const wordSwapControls: ControlsDef = {
  controls: [perEffect[0], ...shared, ...perEffect.slice(1)],
  render: (values) => {
    const { effect, props } = chosen(values);
    const changed = Object.fromEntries(shared.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <h2 className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
        Components that refuse to be <WordSwap key={JSON.stringify(values)} effect={effect} words={words} {...props} {...changed} />
      </h2>
    );
  },
};
