import { CircleFadingArrowUp } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";

const sizes = ["icon-xs", "icon-sm", "icon", "icon-lg"] as const;

export default function ButtonIcon() {
  return (
    <div className="flex items-center gap-2">
      {sizes.map((size) => (
        <Button key={size} variant="outline" size={size} aria-label="Upgrade">
          <CircleFadingArrowUp aria-hidden />
        </Button>
      ))}
    </div>
  );
}
