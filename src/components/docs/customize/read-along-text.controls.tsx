"use client";

import { READ_ALONG_TEXT_DEFAULTS, ReadAlongText } from "@/registry/perception/ui/read-along-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "ReadAlongText" }];
const controls: Control[] = [
  { kind: "slider", prop: "perWord", label: "Per word", min: 60, max: 600, step: 10, default: READ_ALONG_TEXT_DEFAULTS.perWord, code },
  { kind: "slider", prop: "dim", label: "Dim", min: 0, max: 0.6, step: 0.02, default: READ_ALONG_TEXT_DEFAULTS.dim, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: READ_ALONG_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `read-along-text-demo.tsx`. */
export const readAlongTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <ReadAlongText key={JSON.stringify(values)} as="p" className="max-w-md text-center text-lg" {...changed}>
        Every interaction builds on the last one. Every scroll and every page has something to say, so a landing page can tell the story of its product.
      </ReadAlongText>
    );
  },
};
