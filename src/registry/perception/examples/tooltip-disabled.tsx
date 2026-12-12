import { Button } from "@/registry/perception/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";

export default function TooltipDisabled() {
  return (
    <Tooltip>
      {/* A disabled button gets no pointer or focus events, so a focusable wrapper carries the tooltip. */}
      <TooltipTrigger render={<span tabIndex={0} className="inline-flex rounded-lg" />}>
        <Button variant="outline" disabled>
          Publish
        </Button>
      </TooltipTrigger>
      <TooltipContent>Add a title before publishing</TooltipContent>
    </Tooltip>
  );
}
