import { Field, FieldContent, FieldDescription, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import { Switch } from "@/registry/perception/ui/switch";

export default function SwitchDescription() {
  return (
    <Field className="w-full max-w-sm">
      <FieldItem className="items-start justify-between gap-6">
        <FieldContent>
          <FieldLabel>Two-factor authentication</FieldLabel>
          <FieldDescription>Ask for a code from your authenticator app each time you sign in.</FieldDescription>
        </FieldContent>
        <Switch name="two-factor" defaultChecked />
      </FieldItem>
    </Field>
  );
}
