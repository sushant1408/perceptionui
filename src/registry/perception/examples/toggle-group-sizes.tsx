import { Bold, Italic, Underline } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/registry/perception/ui/toggle-group";

const sizes = ["xs", "sm", "default", "lg"] as const;

export default function ToggleGroupSizes() {
  return (
    <div className="flex flex-col items-start gap-4">
      {sizes.map((size) => (
        <ToggleGroup key={size} size={size} variant="outline" spacing={0} multiple aria-label={`Text formatting, ${size}`}>
          <ToggleGroupItem value="bold" aria-label="Bold">
            <Bold aria-hidden />
          </ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label="Italic">
            <Italic aria-hidden />
          </ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label="Underline">
            <Underline aria-hidden />
          </ToggleGroupItem>
        </ToggleGroup>
      ))}
    </div>
  );
}
