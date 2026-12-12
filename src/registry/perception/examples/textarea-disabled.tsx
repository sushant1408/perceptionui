import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { Textarea } from "@/registry/perception/ui/textarea";

export default function TextareaDisabled() {
  return (
    <Field disabled className="w-full max-w-sm">
      <FieldLabel>Release notes</FieldLabel>
      <Textarea name="notes" defaultValue="Locked while the release is being published." />
      <FieldDescription>Editable again once publishing finishes.</FieldDescription>
    </Field>
  );
}
