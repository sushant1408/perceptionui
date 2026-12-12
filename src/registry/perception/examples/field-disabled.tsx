import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";

export default function FieldDisabled() {
  return (
    <Field disabled className="w-full max-w-sm">
      <FieldLabel>Workspace ID</FieldLabel>
      <Input defaultValue="ws_8f3k2m9q7x" className="font-mono" />
      <FieldDescription>Set when the workspace was created. It can&apos;t be changed.</FieldDescription>
    </Field>
  );
}
