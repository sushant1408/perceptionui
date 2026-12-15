"use client";

import { Bold, Italic, Underline } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/registry/perception/ui/toggle-group";
import { unless } from "./code";
import type { ControlsDef } from "./types";

type Variant = "default" | "outline";
type Size = "xs" | "sm" | "default" | "lg";

/** The ToggleGroup demo with the panel's values applied. At defaults it renders exactly `toggle-group-demo.tsx`. */
export const toggleGroupControls: ControlsDef = {
  controls: [
    { kind: "select", prop: "variant", label: "Variant", options: ["default", "outline"], default: "outline", code: [{ tag: "ToggleGroup", value: unless("default") }] },
    { kind: "select", prop: "size", label: "Size", options: ["xs", "sm", "default", "lg"], default: "default", code: [{ tag: "ToggleGroup", value: unless("default") }] },
    { kind: "slider", prop: "spacing", label: "Spacing", min: 0, max: 2, default: 2, code: [{ tag: "ToggleGroup", value: unless(2) }] },
    { kind: "toggle", prop: "multiple", label: "Multiple", default: true, code: [{ tag: "ToggleGroup", value: (choice) => choice || null }] },
  ],
  render: (values) => (
    <ToggleGroup
      // A new key when single and multiple switch, so the pressed items start fresh.
      key={values.multiple ? "multiple" : "single"}
      multiple={values.multiple === true}
      variant={values.variant as Variant}
      size={values.size === "default" ? undefined : (values.size as Size)}
      spacing={values.spacing === 2 ? undefined : (values.spacing as 0 | 1)}
      aria-label="Text formatting"
    >
      <ToggleGroupItem value="bold" aria-label="Bold">
        <Bold aria-hidden />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italic">
        <Italic aria-hidden />
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Underline">
        <Underline aria-hidden />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};
