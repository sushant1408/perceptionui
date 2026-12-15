"use client";

import { Spinner, type SpinnerOwnProps } from "@/registry/perception/ui/spinner";
import { unless } from "./code";
import type { ControlsDef } from "./types";

type Variant = NonNullable<SpinnerOwnProps["variant"]>;

/** The Spinner demo with the panel's values. At defaults it renders exactly `spinner-demo.tsx`. */
function SpinnerPlayground({ variant }: { variant: Variant }) {
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <Spinner variant={variant === "ring" ? undefined : variant} />
      Syncing your workspace...
    </div>
  );
}

export const spinnerControls: ControlsDef = {
  controls: [
    {
      kind: "select",
      prop: "variant",
      label: "Variant",
      options: [
        "ring",
        "arc",
        "ticks",
        "dots",
        "bars",
        "pulse",
        "grid",
        "refresh-cw",
        "refresh-ccw",
        "rotate-cw",
        "rotate-ccw",
        "loader",
        "disc-3",
      ],
      default: "ring",
      code: [{ tag: "Spinner", value: unless("ring") }],
    },
  ],
  render: (values) => <SpinnerPlayground variant={values.variant as Variant} />,
};
