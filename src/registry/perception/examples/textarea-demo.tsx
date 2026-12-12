import { Label } from "@/registry/perception/ui/label";
import { Textarea } from "@/registry/perception/ui/textarea";

export default function TextareaDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="textarea-demo-description">Description</Label>
      <Textarea
        id="textarea-demo-description"
        defaultValue="A shared space for the design systems team: component specs, motion studies, accessibility audits and the weekly interface review."
      />
    </div>
  );
}
