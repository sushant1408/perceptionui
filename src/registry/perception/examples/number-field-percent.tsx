import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/registry/perception/ui/number-field";

export default function NumberFieldPercent() {
  return (
    <Field className="w-full max-w-40">
      <FieldLabel>Discount</FieldLabel>
      <NumberField name="discount" defaultValue={0.15} min={0} max={1} step={0.01} format={{ style: "percent" }} locale="en-US">
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <FieldDescription>Applied at checkout.</FieldDescription>
    </Field>
  );
}
