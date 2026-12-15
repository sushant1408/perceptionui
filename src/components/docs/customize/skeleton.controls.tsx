"use client";

import { Skeleton, SkeletonGroup, type SkeletonVariant } from "@/registry/perception/ui/skeleton";
import type { ControlsDef } from "./types";

function Bones() {
  return (
    <>
      <Skeleton className="size-12 rounded-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-60" />
        <Skeleton className="h-4 w-48" />
      </div>
    </>
  );
}

/** The Skeleton demo with the panel's variant. At `pulse` it renders exactly `skeleton-demo.tsx`. */
function SkeletonPlayground({ variant }: { variant: SkeletonVariant }) {
  if (variant === "pulse") {
    return (
      <div className="flex items-center gap-4">
        <Bones />
      </div>
    );
  }
  return (
    <SkeletonGroup variant={variant} className="flex items-center gap-4">
      <Bones />
    </SkeletonGroup>
  );
}

export const skeletonControls: ControlsDef = {
  controls: [
    {
      kind: "select",
      prop: "variant",
      label: "Variant",
      options: ["pulse", "wave", "shimmer"],
      default: "pulse",
      // Wave needs the group to number its bones, so a choice wraps the demo in one.
      code: (source, choice) =>
        choice === "pulse"
          ? source
          : source
              .replace("import { Skeleton } from", "import { Skeleton, SkeletonGroup } from")
              .replace('<div className="flex items-center gap-4">', `<SkeletonGroup variant="${choice}" className="flex items-center gap-4">`)
              .replace(/<\/div>\n  \);\n\}\s*$/, "</SkeletonGroup>\n  );\n}\n"),
    },
  ],
  render: (values) => <SkeletonPlayground variant={values.variant as SkeletonVariant} />,
};
