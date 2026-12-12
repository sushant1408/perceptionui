import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";

export default function InputField() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Username</FieldLabel>
      <Input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="ada" />
      <FieldDescription>Your public handle. Letters, numbers and dashes.</FieldDescription>
    </Field>
  );
}
