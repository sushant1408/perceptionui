import { Bold, Italic, Underline } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { Kbd, KbdGroup } from "@/registry/perception/ui/kbd";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";

const actions = [
  { label: "Bold", key: "B", Icon: Bold },
  { label: "Italic", key: "I", Icon: Italic },
  { label: "Underline", key: "U", Icon: Underline },
];

export default function TooltipArrow() {
  return (
    <div className="flex gap-1">
      {actions.map(({ label, key, Icon }) => (
        <Tooltip key={label}>
          <TooltipTrigger render={<Button variant="ghost" size="icon-sm" aria-label={label} />}>
            <Icon aria-hidden />
          </TooltipTrigger>
          <TooltipContent arrow>
            {label}
            <KbdGroup>
              <Kbd>Cmd</Kbd>
              <Kbd>{key}</Kbd>
            </KbdGroup>
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
