import { Button } from "@/registry/perception/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/registry/perception/ui/popover";

const dimensions = [
  ["width", "Width", "100%"],
  ["max-width", "Max. width", "300px"],
  ["height", "Height", "25px"],
  ["max-height", "Max. height", "none"],
] as const;

export default function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Open popover</PopoverTrigger>
      <PopoverContent className="w-80">
        <PopoverHeader>
          <PopoverTitle>Dimensions</PopoverTitle>
          <PopoverDescription>Set the dimensions for the layer.</PopoverDescription>
        </PopoverHeader>
        <FieldGroup className="gap-3">
          {dimensions.map(([name, label, value]) => (
            <Field key={name} name={name} orientation="horizontal" className="items-center gap-4">
              <FieldLabel className="w-24 shrink-0">{label}</FieldLabel>
              <Input defaultValue={value} spellCheck={false} autoComplete="off" />
            </Field>
          ))}
        </FieldGroup>
      </PopoverContent>
    </Popover>
  );
}
