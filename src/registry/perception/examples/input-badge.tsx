import { Badge } from "@/registry/perception/ui/badge";
import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";

export default function InputBadge() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>
        Webhook URL
        <Badge variant="secondary">Beta</Badge>
      </FieldLabel>
      <Input type="url" name="webhook" placeholder="https://example.com/hooks/perception" />
      <FieldDescription>We send a POST request here when a build finishes.</FieldDescription>
    </Field>
  );
}
