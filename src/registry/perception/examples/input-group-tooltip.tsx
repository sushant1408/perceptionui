import { Info } from "lucide-react";
import { Field, FieldLabel } from "@/registry/perception/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from "@/registry/perception/ui/input-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";

export default function InputGroupTooltip() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Website</FieldLabel>
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput name="website" autoCapitalize="none" spellCheck={false} placeholder="perceptionui.dev" />
        <InputGroupAddon align="inline-end">
          <Tooltip>
            <TooltipTrigger render={<InputGroupButton size="icon-xs" aria-label="About this field" />}>
              <Info aria-hidden />
            </TooltipTrigger>
            <TooltipContent>Shown on your public profile</TooltipContent>
          </Tooltip>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}
