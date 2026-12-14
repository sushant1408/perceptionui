import { Field, FieldContent, FieldDescription, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import { Switch } from "@/registry/perception/ui/switch";

export default function FieldSwitch() {
  return (
    <Field name="mfa" className="w-full max-w-sm">
      <FieldItem className="items-start justify-between gap-6">
        <FieldContent>
          <FieldLabel>Multi-factor authentication</FieldLabel>
          <FieldDescription>Ask for a code from your phone each time you sign in on a new device.</FieldDescription>
        </FieldContent>
        <Switch />
      </FieldItem>
    </Field>
  );
}
