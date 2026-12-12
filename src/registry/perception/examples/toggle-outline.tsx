import { Bold, Italic } from "lucide-react";
import { Toggle } from "@/registry/perception/ui/toggle";

export default function ToggleOutline() {
  return (
    <div className="flex items-center gap-2">
      <Toggle variant="outline" aria-label="Italic">
        <Italic aria-hidden />
      </Toggle>
      <Toggle variant="outline" aria-label="Bold" defaultPressed>
        <Bold aria-hidden />
      </Toggle>
    </div>
  );
}
