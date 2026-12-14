import { Field, FieldError, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import { Switch } from "@/registry/perception/ui/switch";

export default function SwitchInvalid() {
  return (
    <Field invalid name="privacy" className="w-full max-w-sm">
      <FieldItem>
        <FieldLabel>
          <Switch required />
          I have read the privacy policy
        </FieldLabel>
      </FieldItem>
      <FieldError match>Turn this on to continue.</FieldError>
    </Field>
  );
}
