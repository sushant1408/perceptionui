"use client";

import { POINTER_TEXT_DEFAULTS, PointerText } from "@/registry/perception/ui/pointer-text";
import { effectControls } from "./effects";
import type { ControlsDef } from "./types";

const { controls, chosen } = effectControls({
  tag: "PointerText",
  effects: ["weight", "repel"],
  defaults: POINTER_TEXT_DEFAULTS,
  sliders: {
    weight: [["reach", "Reach", 30, 400, 5], ["nearWeight", "Weight under pointer", 100, 900, 50], ["restWeight", "Weight at rest", 100, 900, 50], ["duration", "Duration", 50, 1000, 10], ["bounce", "Bounce", 0, 0.7, 0.05]],
    repel: [["reach", "Reach", 30, 300, 5], ["push", "Push", 2, 60, 1], ["duration", "Duration", 100, 1200, 20], ["bounce", "Bounce", 0, 0.7, 0.05]],
  },
});

/** The demo with the panel's effect and settings. At defaults it renders exactly `pointer-text-demo.tsx`. */
export const pointerTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const { effect, props } = chosen(values);
    return (
      <PointerText as="h2" effect={effect as "repel" | undefined} className="text-center text-4xl tracking-[-0.03em] sm:text-5xl" {...props}>
        Refuse to be boring.
      </PointerText>
    );
  },
};
