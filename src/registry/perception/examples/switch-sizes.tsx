import { Field, FieldGroup, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import { Switch } from "@/registry/perception/ui/switch";

export default function SwitchSizes() {
  return (
    <FieldGroup className="gap-3">
      <Field>
        <FieldItem>
          <FieldLabel>
            <Switch size="sm" name="compact" defaultChecked />
            Small
          </FieldLabel>
        </FieldItem>
      </Field>
      <Field>
        <FieldItem>
          <FieldLabel>
            <Switch name="regular" defaultChecked />
            Default
          </FieldLabel>
        </FieldItem>
      </Field>
    </FieldGroup>
  );
}
