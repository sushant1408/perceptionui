import { Field, FieldError, FieldLabel } from "@/registry/perception/ui/field";
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/registry/perception/ui/number-field";

export default function NumberFieldInvalid() {
  return (
    <Field invalid className="w-full max-w-40">
      <FieldLabel>Guests</FieldLabel>
      <NumberField name="guests" defaultValue={12} min={1} locale="en-US">
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <FieldError match>The room holds 8 guests at most.</FieldError>
    </Field>
  );
}
