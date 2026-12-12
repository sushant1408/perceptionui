import { Plus } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { ButtonGroup } from "@/registry/perception/ui/button-group";

const rows = [
  { size: "sm", icon: "icon-sm" },
  { size: "default", icon: "icon" },
  { size: "lg", icon: "icon-lg" },
] as const;

export default function ButtonGroupSizes() {
  return (
    <div className="flex flex-col items-start gap-4">
      {rows.map(({ size, icon }) => (
        <ButtonGroup key={size} aria-label={`Text alignment, ${size}`}>
          <Button variant="outline" size={size}>
            Left
          </Button>
          <Button variant="outline" size={size}>
            Center
          </Button>
          <Button variant="outline" size={size}>
            Right
          </Button>
          <Button variant="outline" size={icon} aria-label="Add a column">
            <Plus aria-hidden />
          </Button>
        </ButtonGroup>
      ))}
    </div>
  );
}
