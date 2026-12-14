import { Field, FieldGroup, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import { Switch } from "@/registry/perception/ui/switch";

export default function SwitchDisabled() {
  return (
    <FieldGroup className="gap-3">
      <Field disabled>
        <FieldItem>
          <FieldLabel>
            <Switch name="beta" />
            Beta features
          </FieldLabel>
        </FieldItem>
      </Field>
      <Field disabled>
        <FieldItem>
          <FieldLabel>
            <Switch name="audit" defaultChecked />
            Audit log (required by your plan)
          </FieldLabel>
        </FieldItem>
      </Field>
    </FieldGroup>
  );
}
