import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";

export default function FieldInput() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Email</FieldLabel>
      <Input type="email" name="email" autoComplete="email" placeholder="ada@example.com" />
      <FieldDescription>We send a sign-in link here. No password needed.</FieldDescription>
    </Field>
  );
}
