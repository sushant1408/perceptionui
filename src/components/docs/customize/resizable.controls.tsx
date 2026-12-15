"use client";

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/registry/perception/ui/resizable";
import type { ControlsDef } from "./types";

const flip = (orientation: string) => (orientation === "horizontal" ? "vertical" : "horizontal");

function Cell({ label, fill }: { label: string; fill?: boolean }) {
  return (
    <div className={fill ? "flex h-full items-center justify-center p-6" : "flex h-50 items-center justify-center p-6"}>
      <span className="font-medium">{label}</span>
    </div>
  );
}

/** The Resizable demo, turned on its side or given grips. At defaults it renders exactly `resizable-demo.tsx`. */
export const resizableControls: ControlsDef = {
  controls: [
    {
      kind: "select",
      prop: "orientation",
      label: "Orientation",
      options: ["horizontal", "vertical"],
      default: "horizontal",
      // Both groups turn, so the nested one still splits the other way.
      code: (source, choice) =>
        choice === "horizontal" ? source : source.replace(/orientation="(horizontal|vertical)"/g, (_, o: string) => `orientation="${flip(o)}"`),
    },
    {
      kind: "toggle",
      prop: "withHandle",
      label: "With handle",
      default: false,
      code: [{ tag: "ResizableHandle", value: (choice) => (choice ? true : null) }],
    },
  ],
  render: (values) => {
    const outer = String(values.orientation);
    const withHandle = Boolean(values.withHandle);
    return (
      <ResizablePanelGroup key={outer} orientation={outer as "horizontal" | "vertical"} className="max-w-md rounded-lg border">
        <ResizablePanel defaultSize="50%">
          <Cell label="One" />
        </ResizablePanel>
        <ResizableHandle withHandle={withHandle} />
        <ResizablePanel defaultSize="50%">
          <ResizablePanelGroup orientation={flip(outer) as "horizontal" | "vertical"}>
            <ResizablePanel defaultSize="25%">
              <Cell label="Two" fill />
            </ResizablePanel>
            <ResizableHandle withHandle={withHandle} />
            <ResizablePanel defaultSize="75%">
              <Cell label="Three" fill />
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    );
  },
};
