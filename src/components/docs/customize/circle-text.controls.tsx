"use client";

import { CIRCLE_TEXT_DEFAULTS, CircleText } from "@/registry/perception/ui/circle-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "CircleText" }];
const controls: Control[] = [
  { kind: "select", prop: "direction", label: "Direction", options: ["clockwise", "counterclockwise"], default: CIRCLE_TEXT_DEFAULTS.direction, code },
  { kind: "slider", prop: "radius", label: "Radius", min: 40, max: 140, step: 2, default: CIRCLE_TEXT_DEFAULTS.radius, code },
  { kind: "slider", prop: "turn", label: "One turn", min: 2000, max: 40000, step: 500, default: CIRCLE_TEXT_DEFAULTS.turn, code },
  { kind: "slider", prop: "size", label: "Letter size", min: 9, max: 20, step: 1, default: CIRCLE_TEXT_DEFAULTS.size, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `circle-text-demo.tsx`. */
export const circleTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <CircleText className="uppercase" {...changed}>
        PerceptionUI · Components
      </CircleText>
    );
  },
};
