import { Strikethrough } from "lucide-react";
import { Toggle } from "@/registry/perception/ui/toggle";

export default function ToggleDisabled() {
  return (
    <div className="flex items-center gap-2">
      <Toggle disabled aria-label="Strikethrough">
        <Strikethrough aria-hidden />
      </Toggle>
      <Toggle disabled defaultPressed variant="outline" aria-label="Strikethrough, on">
        <Strikethrough aria-hidden />
      </Toggle>
    </div>
  );
}
