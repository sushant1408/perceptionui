"use client";

import { Rating } from "@/registry/perception/ui/rating";
import { unless } from "./code";
import type { ControlsDef } from "./types";

/** The Rating demo with the panel's values. At defaults it renders exactly `rating-demo.tsx`. */
export const ratingControls: ControlsDef = {
  controls: [
    { kind: "select", prop: "size", label: "Size", options: ["sm", "default", "lg"], default: "default", code: [{ tag: "Rating", value: unless("default") }] },
    {
      kind: "select",
      prop: "precision",
      label: "Precision",
      options: ["1", "0.5"],
      default: "1",
      code: [{ tag: "Rating", value: (c) => (c === "1" ? null : { expr: "0.5" }) }],
    },
    { kind: "toggle", prop: "readOnly", label: "Read only", default: false, code: [{ tag: "Rating" }] },
    { kind: "toggle", prop: "disabled", label: "Disabled", default: false, code: [{ tag: "Rating" }] },
  ],
  render: (values) => (
    <Rating
      key={String(values.precision)}
      defaultValue={3}
      aria-label="Rate this template"
      size={values.size === "default" ? undefined : (values.size as "sm" | "lg")}
      precision={values.precision === "0.5" ? 0.5 : undefined}
      readOnly={values.readOnly ? true : undefined}
      disabled={values.disabled ? true : undefined}
    />
  ),
};
