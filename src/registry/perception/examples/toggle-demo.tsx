import { Bookmark } from "lucide-react";
import { Toggle } from "@/registry/perception/ui/toggle";

export default function ToggleDemo() {
  return (
    <Toggle variant="outline" size="sm" className="data-pressed:[&_svg]:fill-current">
      <Bookmark aria-hidden data-icon="inline-start" />
      Bookmark
    </Toggle>
  );
}
