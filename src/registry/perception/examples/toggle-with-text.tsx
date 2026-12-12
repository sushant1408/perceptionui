import { Italic } from "lucide-react";
import { Toggle } from "@/registry/perception/ui/toggle";

export default function ToggleWithText() {
  return (
    <Toggle>
      <Italic aria-hidden />
      Italic
    </Toggle>
  );
}
