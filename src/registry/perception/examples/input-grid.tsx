import { Field, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";

export default function InputGrid() {
  return (
    <div className="grid w-full max-w-sm grid-cols-2 gap-3">
      <Field>
        <FieldLabel>First name</FieldLabel>
        <Input name="given-name" autoComplete="given-name" placeholder="Ada" />
      </Field>
      <Field>
        <FieldLabel>Last name</FieldLabel>
        <Input name="family-name" autoComplete="family-name" placeholder="Lovelace" />
      </Field>
    </div>
  );
}
