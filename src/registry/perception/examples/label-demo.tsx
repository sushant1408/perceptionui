import { Checkbox } from "@/registry/perception/ui/checkbox";
import { Label } from "@/registry/perception/ui/label";

export default function LabelDemo() {
  return (
    <Label>
      <Checkbox name="terms" />
      Accept terms and conditions
    </Label>
  );
}
