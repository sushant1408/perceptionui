import { Input } from "@/registry/perception/ui/input";
import { Label } from "@/registry/perception/ui/label";

export default function InputDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="input-demo-name">Workspace name</Label>
      <Input
        id="input-demo-name"
        defaultValue="Perception Labs: Design Systems and Interface Research"
        autoComplete="off"
        spellCheck={false}
      />
    </div>
  );
}
