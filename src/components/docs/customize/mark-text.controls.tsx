"use client";

import { MARK_TEXT_DEFAULTS, MarkText } from "@/registry/perception/ui/mark-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "MarkText" }];
const controls: Control[] = [
  { kind: "select", prop: "markStyle", label: "Style", options: ["highlight", "underline", "strike"], default: MARK_TEXT_DEFAULTS.markStyle, code },
  { kind: "color", prop: "color", label: "Color", default: "var(--primary)", code, when: (values) => values.markStyle !== "strike" },
  // A strike starts from the text's color instead of the primary, so it has its own default.
  { kind: "color", prop: "strikeColor", label: "Color", default: "var(--foreground)", code: [{ tag: "MarkText", prop: "color" }], when: (values) => values.markStyle === "strike" },
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 2000, step: 10, default: MARK_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "delay", label: "Delay", min: 0, max: 1500, step: 10, default: MARK_TEXT_DEFAULTS.delay, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `mark-text-demo.tsx`. */
export const markTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(
      controls
        .filter((control) => values[control.prop] !== control.default && (control.when?.(values) ?? true))
        .map((control) => [control.prop === "strikeColor" ? "color" : control.prop, values[control.prop]]),
    );
    // A new key replays the entrance whenever a setting changes. A color shows in place instead, so the mark stays up while someone picks.
    return (
      <MarkText key={JSON.stringify({ ...changed, color: null })} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to <mark>be boring.</mark>
      </MarkText>
    );
  },
};
