"use client";

import { SCROLL_REVEAL_TEXT_DEFAULTS, ScrollRevealText } from "@/registry/perception/ui/scroll-reveal-text";
import type { Control, ControlsDef } from "./types";

const controls: Control[] = [
  { kind: "slider", prop: "dim", label: "Unread opacity", min: 0, max: 0.8, step: 0.05, default: SCROLL_REVEAL_TEXT_DEFAULTS.dim, code: [{ tag: "ScrollRevealText" }] },
  { kind: "slider", prop: "start", label: "Start", min: 0, max: 60, step: 1, default: SCROLL_REVEAL_TEXT_DEFAULTS.start, code: [{ tag: "ScrollRevealText" }] },
  { kind: "slider", prop: "length", label: "Length", min: 5, max: 80, step: 1, default: SCROLL_REVEAL_TEXT_DEFAULTS.length, code: [{ tag: "ScrollRevealText" }] },
];

/** The demo with the panel's settings. At defaults it renders exactly `scroll-reveal-text-demo.tsx`. */
export const scrollRevealTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <ScrollRevealText className="max-w-xl text-2xl font-medium tracking-[-0.02em] text-balance" {...changed}>
        Every detail matters, so each component here was built, tuned and rebuilt until it felt right. The motion follows your scroll, word by word,
        and stops the moment you do. Scroll back up and it reads itself backwards.
      </ScrollRevealText>
    );
  },
};
