import { Underline } from "lucide-react";
import { Toggle } from "@/registry/perception/ui/toggle";

const sizes = ["xs", "sm", "default", "lg"] as const;

export default function ToggleSizes() {
  return (
    <div className="flex items-center gap-2">
      {sizes.map((size) => (
        <Toggle key={size} size={size} variant="outline" aria-label={`Underline, ${size}`}>
          <Underline aria-hidden />
        </Toggle>
      ))}
    </div>
  );
}
