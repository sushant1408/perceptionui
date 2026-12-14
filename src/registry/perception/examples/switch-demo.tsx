import { Field, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import { Switch } from "@/registry/perception/ui/switch";

export default function SwitchDemo() {
  return (
    <Field>
      <FieldItem>
        <FieldLabel>
          <Switch name="airplane-mode" />
          Airplane mode
        </FieldLabel>
      </FieldItem>
    </Field>
  );
}
