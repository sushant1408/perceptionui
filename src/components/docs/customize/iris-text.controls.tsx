"use client";

import { IRIS_TEXT_DEFAULTS, IrisText } from "@/registry/perception/ui/iris-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "IrisText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 3000, step: 10, default: IRIS_TEXT_DEFAULTS.duration, code },
  { kind: "select", prop: "origin", label: "Origin", options: ["center", "left", "bottom-left"], default: IRIS_TEXT_DEFAULTS.origin, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: IRIS_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `iris-text-demo.tsx`. */
export const irisTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <IrisText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </IrisText>
    );
  },
};
