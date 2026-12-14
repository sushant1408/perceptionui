import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/registry/perception/ui/number-field";

export default function NumberFieldMinMax() {
  return (
    <Field className="w-full max-w-40">
      <FieldLabel>Seats</FieldLabel>
      <NumberField name="seats" defaultValue={1} min={1} max={10} locale="en-US">
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <FieldDescription>Between 1 and 10. The steppers stop at each end.</FieldDescription>
    </Field>
  );
}
