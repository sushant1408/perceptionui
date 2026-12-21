"use client";

import { STREAK_TEXT_DEFAULTS, StreakText } from "@/registry/perception/ui/streak-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "StreakText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 2000, step: 10, default: STREAK_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "stagger", label: "Stagger", min: 0, max: 300, step: 1, default: STREAK_TEXT_DEFAULTS.stagger, code },
  { kind: "slider", prop: "travel", label: "Travel", min: 8, max: 160, step: 1, default: STREAK_TEXT_DEFAULTS.travel, code },
  { kind: "slider", prop: "trail", label: "Trail", min: 0, max: 30, step: 1, default: STREAK_TEXT_DEFAULTS.trail, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: STREAK_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `streak-text-demo.tsx`. */
export const streakTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <StreakText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </StreakText>
    );
  },
};
