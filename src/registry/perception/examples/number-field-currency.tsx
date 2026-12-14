import { Field, FieldLabel } from "@/registry/perception/ui/field";
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/registry/perception/ui/number-field";

export default function NumberFieldCurrency() {
  return (
    <Field className="w-full max-w-44">
      <FieldLabel>Price</FieldLabel>
      <NumberField name="price" defaultValue={12.5} min={0} step={0.01} format={{ style: "currency", currency: "USD" }} locale="en-US">
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
    </Field>
  );
}
