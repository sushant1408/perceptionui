import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
} from "@/registry/perception/ui/number-field";

export default function NumberFieldScrub() {
  return (
    <Field className="w-full max-w-40">
      <NumberField name="opacity" defaultValue={80} min={0} max={100} format={{ style: "unit", unit: "percent" }} locale="en-US">
        <NumberFieldScrubArea>
          <FieldLabel>Opacity</FieldLabel>
        </NumberFieldScrubArea>
          <NumberFieldGroup>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldGroup>
      </NumberField>
      <FieldDescription>Drag the label left or right to change it.</FieldDescription>
    </Field>
  );
}
