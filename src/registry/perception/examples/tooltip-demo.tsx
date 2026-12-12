import { Button } from "@/registry/perception/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";

export default function TooltipDemo() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" />}>Hover</TooltipTrigger>
      <TooltipContent>Add to library</TooltipContent>
    </Tooltip>
  );
}
