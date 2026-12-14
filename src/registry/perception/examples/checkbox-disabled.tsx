import { Checkbox } from "@/registry/perception/ui/checkbox";
import { Field, FieldGroup, FieldItem, FieldLabel } from "@/registry/perception/ui/field";

export default function CheckboxDisabled() {
  return (
    <FieldGroup className="gap-3">
      <Field disabled>
        <FieldItem>
          <FieldLabel>
            <Checkbox name="sync" />
            Sync over cellular
          </FieldLabel>
        </FieldItem>
      </Field>
      <Field disabled>
        <FieldItem>
          <FieldLabel>
            <Checkbox name="backups" defaultChecked />
            Automatic backups
          </FieldLabel>
        </FieldItem>
      </Field>
    </FieldGroup>
  );
}
