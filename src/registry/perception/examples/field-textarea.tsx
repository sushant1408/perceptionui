import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { Textarea } from "@/registry/perception/ui/textarea";

export default function FieldTextarea() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Feedback</FieldLabel>
      <Textarea name="feedback" placeholder="What would make this better?" />
      <FieldDescription>Read by the team every Friday.</FieldDescription>
    </Field>
  );
}
