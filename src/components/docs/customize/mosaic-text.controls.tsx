"use client";

import { MOSAIC_TEXT_DEFAULTS, MosaicText } from "@/registry/perception/ui/mosaic-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "MosaicText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 3000, step: 10, default: MOSAIC_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "pixelSize", label: "Pixel size", min: 4, max: 48, step: 1, default: MOSAIC_TEXT_DEFAULTS.pixelSize, code },
  { kind: "slider", prop: "steps", label: "Steps", min: 2, max: 16, step: 1, default: MOSAIC_TEXT_DEFAULTS.steps, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: MOSAIC_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `mosaic-text-demo.tsx`. */
export const mosaicTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <MosaicText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </MosaicText>
    );
  },
};
