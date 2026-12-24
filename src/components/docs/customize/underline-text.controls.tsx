"use client";

import { UNDERLINE_TEXT_DEFAULTS, UnderlineText } from "@/registry/perception/ui/underline-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "UnderlineText" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: "var(--brand)", code },
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 1200, step: 10, default: UNDERLINE_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "thickness", label: "Thickness", min: 1, max: 10, step: 1, default: UNDERLINE_TEXT_DEFAULTS.thickness, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: UNDERLINE_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `underline-text-demo.tsx`. */
export const underlineTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <h2 className="text-center text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
        <UnderlineText color="var(--brand)" {...changed}>
          Refuse to be boring.
        </UnderlineText>
      </h2>
    );
  },
};
