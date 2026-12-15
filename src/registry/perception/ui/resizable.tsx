"use client";

import { GripVertical } from "lucide-react";
import type { ComponentProps } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
import { cn } from "@/registry/perception/lib/utils";

/**
 * Panels a person can resize by dragging the handles between them, or with the arrow keys on a
 * focused handle. Give sizes with a unit, such as `"50%"`: a plain number is pixels.
 */
function ResizablePanelGroup({
  className,
  resizeTargetMinimumSize = { coarse: 44, fine: 16 },
  ...props
}: ComponentProps<typeof Group>) {
  return (
    <Group
      data-slot="resizable-panel-group"
      resizeTargetMinimumSize={resizeTargetMinimumSize}
      className={cn(className)}
      {...props}
    />
  );
}

function ResizablePanel({ className, ...props }: ComponentProps<typeof Panel>) {
  return <Panel data-slot="resizable-panel" className={cn(className)} {...props} />;
}

export interface ResizableHandleOwnProps {
  /** Shows a grip on the line, so the handle reads as something to drag. */
  withHandle?: boolean;
}

/** The line between two panels. Its hit area is wider than the line: 16px for a mouse, 44px on touch. */
function ResizableHandle({ withHandle, className, ...props }: ResizableHandleOwnProps & ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="resizable-handle"
      className={cn(
        "group/handle relative flex shrink-0 items-center justify-center bg-border",
        "aria-[orientation=vertical]:w-px aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full",
        "data-[separator=hover]:bg-ring/60 data-[separator=active]:bg-ring",
        "outline-1 -outline-offset-1 outline-transparent transition-[background-color,outline-color,box-shadow] duration-150 ease-out focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
        className,
      )}
      {...props}
    >
      {withHandle && (
        <div
          data-slot="resizable-handle-grip"
          className="z-10 flex h-4 w-3 shrink-0 items-center justify-center rounded-xs border bg-border group-aria-[orientation=horizontal]/handle:rotate-90"
        >
          <GripVertical aria-hidden="true" className="size-2.5 text-muted-foreground" />
        </div>
      )}
    </Separator>
  );
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup };
