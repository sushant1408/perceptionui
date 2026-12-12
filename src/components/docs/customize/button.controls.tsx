"use client";

import { Button } from "@/registry/perception/ui/button";
import type { ControlsDef } from "./types";

type Variant = "default" | "secondary" | "outline" | "ghost" | "destructive" | "link";
type Size = "sm" | "default" | "lg" | "icon" | "icon-sm" | "icon-lg";

/** The Button demo with the panel's values applied. At defaults it renders exactly `button-demo.tsx`. */
export const buttonControls: ControlsDef = {
  components: ["Button"],
  controls: [
    {
      kind: "segmented",
      component: "Button",
      prop: "variant",
      label: "Variant",
      options: ["default", "secondary", "outline", "ghost", "destructive", "link"],
      default: "default",
    },
    { kind: "segmented", component: "Button", prop: "size", label: "Size", options: ["sm", "default", "lg"], default: "default" },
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
