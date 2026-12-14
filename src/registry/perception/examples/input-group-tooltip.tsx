import { Info } from "lucide-react";
import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from "@/registry/perception/ui/input-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";

const hint = "Shown on your public profile";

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
            <TooltipTrigger render={<InputGroupButton size="icon-xs" aria-label={`About this field: ${hint}`} />}>
              <Info aria-hidden />
            </TooltipTrigger>
            <TooltipContent>{hint}</TooltipContent>
          </Tooltip>
        </InputGroupAddon>
      </InputGroup>
      {/* Tooltips are visual only, so the hint also describes the input for screen readers. */}
      <FieldDescription className="sr-only">{hint}</FieldDescription>
    </Field>
  );
}
