import { Field, FieldError, FieldLabel } from "@/registry/perception/ui/field";
import { Textarea } from "@/registry/perception/ui/textarea";

export default function TextareaInvalid() {
  return (
    <Field invalid className="w-full max-w-sm">
      <FieldLabel>Summary</FieldLabel>
      <Textarea name="summary" defaultValue="tbd" />
      <FieldError match>Write at least a sentence, so reviewers know what changed.</FieldError>
    </Field>
  );
}
