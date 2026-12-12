import { Input } from "@/registry/perception/ui/input";
import { Label } from "@/registry/perception/ui/label";

export default function LabelField() {
  // Outside a Field, htmlFor and id tie the label to its input. Inside a Field, FieldLabel does it for you.
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="label-field-email">Email</Label>
      <Input id="label-field-email" type="email" autoComplete="email" placeholder="you@company.com" />
    </div>
  );
}
