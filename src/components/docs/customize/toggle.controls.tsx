"use client";

import { Bookmark } from "lucide-react";
import { Toggle } from "@/registry/perception/ui/toggle";
import { unless } from "./code";
import type { ControlsDef } from "./types";

type Variant = "default" | "outline";
type Size = "xs" | "sm" | "default" | "lg";

/** The Toggle demo with the panel's values applied. At defaults it renders exactly `toggle-demo.tsx`. */
export const toggleControls: ControlsDef = {
  controls: [
    { kind: "select", prop: "variant", label: "Variant", options: ["default", "outline"], default: "outline", code: [{ tag: "Toggle", value: unless("default") }] },
    { kind: "select", prop: "size", label: "Size", options: ["xs", "sm", "default", "lg"], default: "sm", code: [{ tag: "Toggle", value: unless("default") }] },
    { kind: "toggle", prop: "disabled", label: "Disabled", default: false, code: [{ tag: "Toggle" }] },
  ],
  render: (values) => (
    <Toggle
      variant={values.variant as Variant}
      size={values.size as Size}
      disabled={values.disabled === true || undefined}
      className="data-pressed:[&_svg]:fill-current"
    >
      <Bookmark aria-hidden data-icon="inline-start" />
      Bookmark
    </Toggle>
  ),
};
