import { Save } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { Kbd, KbdGroup } from "@/registry/perception/ui/kbd";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";

export default function TooltipShortcut() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" size="icon-sm" aria-label="Save" />}>
        <Save aria-hidden />
      </TooltipTrigger>
      <TooltipContent>
        Save
        <KbdGroup>
          <Kbd>Cmd</Kbd>
          <Kbd>S</Kbd>
        </KbdGroup>
      </TooltipContent>
    </Tooltip>
  );
}
