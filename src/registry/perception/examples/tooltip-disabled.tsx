"use client";

import { useId } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";

const reason = "Add a title before publishing";

export default function TooltipDisabled() {
  const reasonId = useId();

  return (
    <>
      <Tooltip>
        {/* A disabled button gets no pointer or focus events, so a focusable wrapper carries the tooltip. */}
        <TooltipTrigger render={<span tabIndex={0} aria-describedby={reasonId} className="inline-flex rounded-lg" />}>
          <Button variant="outline" disabled>
            Publish
          </Button>
        </TooltipTrigger>
        <TooltipContent>{reason}</TooltipContent>
      </Tooltip>
      {/* Tooltips are visual only, so screen readers get the reason here. */}
      <span id={reasonId} className="sr-only">
        {reason}
      </span>
    </>
  );
}
