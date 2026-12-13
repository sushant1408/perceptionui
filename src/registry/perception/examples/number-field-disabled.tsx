import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/registry/perception/ui/number-field";

export default function NumberFieldDisabled() {
  return (
    <Field disabled className="w-full max-w-40">
      <FieldLabel>Seats</FieldLabel>
      <NumberField name="seats" defaultValue={5} locale="en-US">
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <FieldDescription>Seats are set by your plan.</FieldDescription>
    </Field>
  );
}
