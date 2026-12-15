"use client";

import { Slider, SliderLabel, SliderValue } from "@/registry/perception/ui/slider";
import type { ControlsDef } from "./types";

/** The Slider demo with the panel's values applied. At defaults it renders exactly `slider-demo.tsx`. */
export const sliderControls: ControlsDef = {
  controls: [
    { kind: "select", prop: "kind", label: "Kind", options: ["single", "range"], default: "single", code: [
        { tag: "Slider", prop: "defaultValue", value: (choice) => ({ expr: choice === "range" ? "[25, 75]" : "75" }) },
        {
          tag: "Slider",
          prop: "thumbLabels",
          value: (choice) => (choice === "range" ? { expr: '["Minimum volume", "Maximum volume"]' } : null),
        },
      ] },
    { kind: "toggle", prop: "disabled", label: "Disabled", default: false, code: [{ tag: "Slider" }] },
  ],
  render: (values) => {
    const range = values.kind === "range";
    return (
      <Slider
        // A new key when the kind changes, so the slider starts from that kind's default value.
        key={range ? "range" : "single"}
        defaultValue={range ? [25, 75] : 75}
        locale="en-US"
        thumbLabels={range ? ["Minimum volume", "Maximum volume"] : undefined}
        disabled={values.disabled === true || undefined}
        className="max-w-xs"
      >
        <div className="flex items-center justify-between">
          <SliderLabel>Volume</SliderLabel>
          <SliderValue />
        </div>
      </Slider>
    );
  },
};
