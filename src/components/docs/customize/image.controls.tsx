"use client";

import { Image } from "@/registry/perception/ui/image";
import { unless } from "./code";
import type { ControlsDef } from "./types";

/** The Image demo with the panel's values. At defaults it renders exactly `image-demo.tsx`. */
export const imageControls: ControlsDef = {
  controls: [
    { kind: "select", prop: "fit", label: "Fit", options: ["cover", "contain"], default: "cover", code: [{ tag: "Image", value: unless("cover") }] },
    {
      kind: "select",
      prop: "rounded",
      label: "Rounded",
      options: ["none", "default", "full"],
      default: "default",
      code: [{ tag: "Image", value: unless("default") }],
    },
  ],
  render: (values) => (
    <Image
      src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=800&q=80&auto=format&fit=crop"
      alt="An audience seated in a dark conference hall"
      width={1200}
      height={800}
      fit={values.fit === "cover" ? undefined : "contain"}
      rounded={values.rounded === "default" ? undefined : (values.rounded as "none" | "full")}
      className="max-w-md"
    />
  ),
};
