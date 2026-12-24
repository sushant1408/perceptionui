"use client";

import { BLOCK_TEXT_DEFAULTS, BlockText } from "@/registry/perception/ui/block-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "BlockText" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: "var(--brand)", code },
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 2000, step: 10, default: BLOCK_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "stagger", label: "Stagger", min: 0, max: 400, step: 1, default: BLOCK_TEXT_DEFAULTS.stagger, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `block-text-demo.tsx`. */
export const blockTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <BlockText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" color="var(--brand)" {...changed}>
        Components that refuse to be boring.
      </BlockText>
    );
  },
};
