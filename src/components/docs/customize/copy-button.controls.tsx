"use client";

import { CopyButton } from "@/registry/perception/ui/copy-button";
import { unless } from "./code";
import type { ControlsDef } from "./types";

type Variant = "default" | "secondary" | "outline" | "ghost";
const VALUE = "npx shadcn@latest add https://perceptionui.dev/r/copy-button.json";

/** The Copy Button demo with the panel's values applied. At defaults it renders exactly `copy-button-demo.tsx`. */
export const copyButtonControls: ControlsDef = {
  controls: [
    {
      kind: "select",
      prop: "variant",
      label: "Variant",
      options: ["outline", "ghost", "secondary", "default"],
      default: "outline",
      code: [{ tag: "CopyButton", value: unless("ghost") }],
    },
    {
      kind: "select",
      prop: "content",
      label: "Content",
      options: ["icon and text", "icon", "text"],
      default: "icon and text",
      code: (source, choice) =>
        choice === "icon"
          ? source.replace(/>\s*Copy command\s*<\/CopyButton>/, ' aria-label="Copy command" />')
          : source.replace("<CopyButton ", "<CopyButton icon={false} "),
    },
  ],
  render: (values) => {
    const variant = values.variant as Variant;
    if (values.content === "icon") return <CopyButton value={VALUE} variant={variant} aria-label="Copy command" />;
    return (
      <CopyButton value={VALUE} variant={variant} icon={values.content === "text" ? false : undefined}>
        Copy command
      </CopyButton>
    );
  },
};
