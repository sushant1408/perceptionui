import { Input } from "@/registry/perception/ui/input";
import { Label } from "@/registry/perception/ui/label";

export default function InputFile() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="input-file-logo">Workspace logo</Label>
      <Input id="input-file-logo" type="file" accept="image/png,image/svg+xml" />
    </div>
  );
}
