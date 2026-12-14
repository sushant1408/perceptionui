import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/registry/perception/ui/number-field";

export default function NumberFieldDemo() {
  return (
    <Field className="w-full max-w-40">
      <FieldLabel>Quantity</FieldLabel>
      <NumberField name="quantity" defaultValue={1} min={1} max={99} locale="en-US">
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <FieldDescription>Up to 99 per order.</FieldDescription>
    </Field>
  );
}
