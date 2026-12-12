import { Input } from "@/registry/perception/ui/input";
import { Label } from "@/registry/perception/ui/label";

export default function InputDisabled() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="input-disabled-plan">Plan</Label>
      <Input id="input-disabled-plan" defaultValue="Team, billed yearly" disabled className="peer" />
    </div>
  );
}
