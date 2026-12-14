import { Checkbox } from "@/registry/perception/ui/checkbox";
import { Field, FieldItem, FieldLabel } from "@/registry/perception/ui/field";

export default function CheckboxBasic() {
  return (
    <Field>
      <FieldItem>
        <FieldLabel>
          <Checkbox name="terms" />
          Accept terms and conditions
        </FieldLabel>
      </FieldItem>
    </Field>
  );
}
