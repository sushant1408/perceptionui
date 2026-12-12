import { Checkbox } from "@/registry/perception/ui/checkbox";
import { Field, FieldError, FieldItem, FieldLabel } from "@/registry/perception/ui/field";

export default function CheckboxInvalid() {
  return (
    <Field invalid name="terms" className="w-full max-w-sm">
      <FieldItem>
        <FieldLabel>
          <Checkbox required />
          Accept terms and conditions
        </FieldLabel>
      </FieldItem>
      <FieldError match>Accept the terms to create your account.</FieldError>
    </Field>
  );
}
