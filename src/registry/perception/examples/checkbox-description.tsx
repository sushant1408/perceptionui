import { Checkbox } from "@/registry/perception/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldItem, FieldLabel } from "@/registry/perception/ui/field";

export default function CheckboxDescription() {
  return (
    <Field className="w-full max-w-sm">
      <FieldItem className="items-start">
        <Checkbox name="marketing" defaultChecked className="mt-px" />
        <FieldContent>
          <FieldLabel>Product updates</FieldLabel>
          <FieldDescription>One email a month about new components and blocks. No spam.</FieldDescription>
        </FieldContent>
      </FieldItem>
    </Field>
  );
}
