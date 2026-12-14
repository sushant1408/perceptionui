import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { Textarea } from "@/registry/perception/ui/textarea";

export default function TextareaField() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Bio</FieldLabel>
      <Textarea name="bio" placeholder="Designer, mostly motion. Based in Lisbon." />
      <FieldDescription>Shown on your public profile.</FieldDescription>
    </Field>
  );
}
