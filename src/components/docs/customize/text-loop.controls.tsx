"use client";

import { TEXT_LOOP_DEFAULTS, TextLoop } from "@/registry/perception/ui/text-loop";
import { effectControls } from "./effects";
import type { ControlsDef } from "./types";

const { controls, chosen } = effectControls({
  tag: "TextLoop",
  effects: ["shine", "wave", "glitch", "circle"],
  defaults: TEXT_LOOP_DEFAULTS,
  sliders: {
    shine: [["duration", "Duration", 300, 5000, 50], ["rest", "Rest between", 0, 6000, 100], ["band", "Band width", 4, 40, 1], ["dim", "Base opacity", 0.1, 0.9, 0.05]],
    wave: [["amplitude", "Height", 1, 24, 1], ["period", "Period", 300, 4000, 50], ["phase", "Phase step", 10, 200, 5]],
    glitch: [["every", "Burst every", 2000, 8000, 100], ["offset", "Offset", 1, 12, 1]],
    circle: [["radius", "Radius", 40, 140, 2], ["turn", "One turn", 2000, 40000, 500], ["size", "Letter size", 9, 20, 1]],
  },
  selects: { circle: [["direction", "Direction", ["clockwise", "counterclockwise"]]] },
});

/** The demo with the panel's loop and settings. At defaults it renders exactly `text-loop-demo.tsx`. */
export const textLoopControls: ControlsDef = {
  controls,
  render: (values) => {
    const { effect, props } = chosen(values);
    return (
      <TextLoop as="h2" effect={effect} className="text-center text-3xl font-semibold tracking-[-0.03em] sm:text-4xl" {...props}>
        Refuse to be boring.
      </TextLoop>
    );
  },
};
