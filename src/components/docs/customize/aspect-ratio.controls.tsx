"use client";

import { AspectRatio } from "@/registry/perception/ui/aspect-ratio";
import type { ControlsDef } from "./types";

const ratios: Record<string, number> = { "16 / 9": 16 / 9, "4 / 3": 4 / 3, "1": 1, "3 / 4": 3 / 4, "9 / 16": 9 / 16 };

// Taller ratios get a narrower frame, so every choice stays about 250 to 340px tall.
const widths: Record<string, string> = {
  "16 / 9": "max-w-md",
  "4 / 3": "max-w-md",
  "1": "max-w-xs",
  "3 / 4": "max-w-60",
  "9 / 16": "max-w-48",
};

/** The Aspect Ratio demo with the panel's ratio. At defaults it renders exactly `aspect-ratio-demo.tsx`. */
export const aspectRatioControls: ControlsDef = {
  controls: [
    {
      kind: "select",
      prop: "ratio",
      label: "Ratio",
      options: Object.keys(ratios),
      default: "16 / 9",
      code: [
        { tag: "AspectRatio", value: (choice) => ({ expr: String(choice) }) },
        { tag: "div", prop: "className", first: true, value: (choice) => `w-full ${widths[String(choice)]}` },
      ],
    },
  ],
  render: (values) => (
    <div className={`w-full ${widths[String(values.ratio)]}`}>
      <AspectRatio ratio={ratios[String(values.ratio)]} className="rounded-lg">
        <img
          src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80&auto=format&fit=crop"
          alt="An audience seated in a dark conference hall"
          width={1200}
          height={675}
          className="size-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
      </AspectRatio>
    </div>
  ),
};
