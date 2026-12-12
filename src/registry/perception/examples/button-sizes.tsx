import { ArrowUpRight } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";

const rows = [
  { size: "xs", icon: "icon-xs", label: "Extra small" },
  { size: "sm", icon: "icon-sm", label: "Small" },
  { size: "default", icon: "icon", label: "Default" },
  { size: "lg", icon: "icon-lg", label: "Large" },
] as const;

export default function ButtonSizes() {
  return (
    <div className="flex flex-col items-start gap-3">
      {rows.map((row) => (
        <div key={row.size} className="flex items-center gap-2">
          <Button size={row.size} variant="outline">
            {row.label}
          </Button>
          <Button size={row.icon} variant="outline" aria-label="Open in a new tab">
            <ArrowUpRight aria-hidden />
          </Button>
        </div>
      ))}
    </div>
  );
}
