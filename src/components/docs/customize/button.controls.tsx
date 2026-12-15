"use client";

import { Button } from "@/registry/perception/ui/button";
import { unless } from "./code";
import type { ControlsDef } from "./types";

type Variant = "default" | "secondary" | "outline" | "ghost" | "destructive" | "link";
type Size = "xs" | "sm" | "default" | "lg";

/** The Button demo with the panel's values applied. At defaults it renders exactly `button-demo.tsx`. */
export const buttonControls: ControlsDef = {
  controls: [
    {
      kind: "select",
      prop: "variant",
      label: "Variant",
      options: ["default", "secondary", "outline", "ghost", "destructive", "link"],
      default: "default",
      code: [{ tag: "Button", value: unless("default") }],
    },
    { kind: "select", prop: "size", label: "Size", options: ["xs", "sm", "default", "lg"], default: "default", code: [{ tag: "Button", value: unless("default") }] },
  ],
  render: (values) => (
    <Button
      variant={values.variant === "default" ? undefined : (values.variant as Variant)}
      size={values.size === "default" ? undefined : (values.size as Size)}
    >
      Save changes
    </Button>
  ),
};
